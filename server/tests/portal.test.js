import test from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import config from "../config/env.js";
import Project from "../models/Project.js";
import Client from "../models/Client.js";
import Access from "../models/PortalAccess.js";
import * as portal from "../controllers/portal.controller.js";

test("a single-use invitation grants only the linked project summary and supports logout and revocation", async t => {
  const project = { _id: "123456789012345678901234", clientId: "old-client", name: "Launch",
    service: "Web design", stage: "design", status: "active", progress: 35, startDate: "", dueDate: "",
    notes: "private", budget: "private" };
  const client = { _id: "223456789012345678901234", status: "active", email: "client@example.invalid" };
  let grant, code, deliveryFails = false;
  const matches = query => grant && Object.entries(query).every(([key, value]) =>
    key === "expiresAt" ? grant.expiresAt > value.$gt : grant[key] === value);
  t.mock.method(Project, "findOne", () => ({ select: () => project }));
  t.mock.method(Project, "findById", id => ({ select: () => id === project._id ? project : null }));
  t.mock.method(Client, "findOne", query => ({ select: () =>
    query.$or.some(item => item.legacyId === "old-client") ? client : null }));
  t.mock.method(Access, "updateOne", (query, update) => { grant = { ...query, ...update.$set }; });
  t.mock.method(Access, "findOneAndUpdate", (query, update) =>
    matches(query) ? Object.assign(grant, update.$set) : null);
  t.mock.method(Access, "findOne", query => matches(query) ? grant : null);
  t.mock.method(Access, "deleteOne", query => { if (matches(query)) grant = null; });
  const original = { ...config.smtp };
  t.after(() => Object.assign(config.smtp, original));
  Object.assign(config.smtp, { host: "smtp.example.invalid", port: 587, user: "fixture", pass: "fixture", from: "studio@example.invalid" });
  t.mock.method(nodemailer, "createTransport", () => ({
    verify: async () => true,
    sendMail: async message => {
      if (deliveryFails) throw new Error("Simulated mail error");
      assert.equal(message.to, client.email);
      code = message.text.match(/code is ([a-f0-9]{24})/)[1];
    },
  }));

  async function call(handler, body = {}, token = "") {
    let result;
    await handler({ params: { id: project._id }, body, get: () => "Bearer " + token },
      { json: value => { result = value; } }, err => { throw err; });
    return result;
  }
  const invite = () => call(portal.invite, { clientId: client._id, email: client.email });
  const login = () => call(portal.signIn, { code });
  const read = token => call(portal.readProject, {}, token);
  await invite();
  const first = await login();
  await assert.rejects(login, /Access expired/);
  const { data } = await read(first.token);
  assert.equal(data.name, project.name);
  assert.deepEqual(Object.keys(data).sort(), ["dueDate", "name", "progress", "service", "stage", "startDate", "status"]);
  await call(portal.signOut, {}, first.token);
  await assert.rejects(read(first.token), /Access expired/);
  await invite();
  const second = await login();
  await call(portal.revoke);
  await assert.rejects(read(second.token), /Access expired/);
  await invite();
  grant.expiresAt = new Date(0);
  await assert.rejects(login, /Access expired/);
  await invite();
  const third = await login();
  project.clientId = "another-client";
  await assert.rejects(read(third.token), /Access expired/);
  project.clientId = "old-client";
  deliveryFails = true;
  await assert.rejects(invite, /Unable to send/);
  assert.equal(grant, null);
  client.status = "past";
  await assert.rejects(invite, /active client/);
});
