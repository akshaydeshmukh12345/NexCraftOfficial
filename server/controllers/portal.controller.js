import { createHash, randomBytes } from "node:crypto";
import Client from "../models/Client.js";
import Project from "../models/Project.js";
import PortalAccess from "../models/PortalAccess.js";
import { findById, validateRecordId } from "../utils/workspace-helpers.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { sendPortalCode } from "../services/email.service.js";

const digest = value => createHash("sha256").update(value).digest("hex");
const expiry = minutes => new Date(Date.now() + minutes * 60000);
const denied = () => ApiError.unauthorized("Access expired or unavailable. Request a new code from your project contact.");

async function selectedProject(req) {
  validateRecordId(req.params.id);
  const project = await findById(Project, req.params.id);
  if (!project) throw ApiError.notFound("Project not found.");
  return project;
}

async function linkedClient(project) {
  if (!project?.clientId || project.archived || project.status === "archived") return null;
  const client = await findById(Client, project.clientId);
  return client?.status === "active" && client.email ? client : null;
}

export const invite = asyncHandler(async (req, res) => {
  const project = await selectedProject(req);
  const client = await linkedClient(project);
  if (!client || client.email !== req.body?.email || String(client._id) !== req.body?.clientId) {
    throw ApiError.conflict("Check the linked active client and email, then refresh the preview.");
  }
  const code = randomBytes(12).toString("hex");
  const grant = { client: client._id, email: client.email, kind: "code", digest: digest(code), expiresAt: expiry(15) };
  await PortalAccess.updateOne({ _id: project._id }, { $set: grant }, { upsert: true, runValidators: true });
  const result = await sendPortalCode(client.email, code);
  if (!result.sent) {
    await PortalAccess.deleteOne({ _id: project._id, digest: grant.digest });
    throw new ApiError(503, "Unable to send the code. Check email delivery and try again.");
  }
  res.json({ success: true });
});

export const revoke = asyncHandler(async (req, res) => {
  const project = await selectedProject(req);
  await PortalAccess.deleteOne({ _id: project._id });
  res.json({ success: true });
});

async function summary(grant) {
  if (!grant) throw denied();
  const project = await Project.findById(grant._id)
    .select("clientId name service stage status progress startDate dueDate archived");
  const client = await linkedClient(project);
  if (!client || String(client._id) !== String(grant.client) || client.email !== grant.email) {
    await PortalAccess.deleteOne({ _id: grant._id, digest: grant.digest });
    throw denied();
  }
  const { name, service, stage, status, progress, startDate, dueDate } = project;
  return { name, service, stage, status, progress, startDate, dueDate };
}

export const signIn = asyncHandler(async (req, res) => {
  const code = req.body?.code;
  if (typeof code !== "string" || !/^[a-f0-9]{24}$/.test(code)) throw denied();
  const token = randomBytes(32).toString("hex");
  const grant = await PortalAccess.findOneAndUpdate(
    { kind: "code", digest: digest(code), expiresAt: { $gt: new Date() } },
    { $set: { kind: "session", digest: digest(token), expiresAt: expiry(60) } },
    { returnDocument: "after" },
  );
  await summary(grant);
  res.json({ token });
});

function session(req) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get("authorization") || "")?.[1];
  if (!token) throw denied();
  return { kind: "session", digest: digest(token), expiresAt: { $gt: new Date() } };
}

export const readProject = asyncHandler(async (req, res) => {
  const grant = await PortalAccess.findOne(session(req));
  res.json({ data: await summary(grant) });
});

export const signOut = asyncHandler(async (req, res) => {
  await PortalAccess.deleteOne(session(req));
  res.json({ success: true });
});
