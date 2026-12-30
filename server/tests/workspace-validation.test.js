import test from "node:test";
import assert from "node:assert/strict";
import Client from "../models/Client.js";
import Project from "../models/Project.js";
import TeamMember from "../models/TeamMember.js";
import { hasAdminPermission, ADMIN_PERMISSIONS } from "../config/admin-permissions.js";
import { getPagination } from "../utils/pagination.js";
import { csvCell, createWorkspaceHandlers } from "../controllers/admin.workspace.controller.js";
import workspaceRoutes from "../routes/admin.workspace.routes.js";

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("workspace records enforce required identity, email, status and date validation", async () => {
  await assert.rejects(new Client({ name: "", email: "invalid", status: "unknown", since: "2026-02-30" }).validate());
  await assert.rejects(new Project({ name: "Website", stage: "unknown", startDate: "2026-01-10", dueDate: "2026-01-09" }).validate());
  await assert.rejects(new TeamMember({ name: "Member", email: "not-an-email", status: "pending" }).validate());
});

test("empty optional emails validate without indexing empty strings", async () => {
  const client = new Client({ name: "Client", email: "" });
  const member = new TeamMember({ name: "Member", email: "" });
  await client.validate();
  await member.validate();
  assert.equal(client.email, undefined);
  assert.equal(member.email, undefined);
});

test("workspace write permissions are server-defined for active admin roles", () => {
  const adminAccount = { role: "admin", status: "active" };
  const superadmin = { role: "superadmin", status: "active" };
  const disabled = { role: "admin", status: "disabled" };
  for (const permission of [ADMIN_PERMISSIONS.clientsRead, ADMIN_PERMISSIONS.clientsWrite, ADMIN_PERMISSIONS.projectsRead, ADMIN_PERMISSIONS.projectsWrite, ADMIN_PERMISSIONS.teamRead, ADMIN_PERMISSIONS.teamWrite]) {
    assert.equal(hasAdminPermission(adminAccount, permission), true);
    assert.equal(hasAdminPermission(superadmin, permission), true);
    assert.equal(hasAdminPermission(disabled, permission), false);
  }
  assert.equal(hasAdminPermission({ role: "unknown", status: "active" }, ADMIN_PERMISSIONS.clientsRead), false);
});

test("workspace pagination clamps untrusted page sizes", () => {
  assert.deepEqual(getPagination({ page: "-2", limit: "500000" }), { page: 1, limit: 100, skip: 0 });
  assert.deepEqual(getPagination({ page: "3", limit: "25" }), { page: 3, limit: 25, skip: 50 });
});

test("CSV export escapes quotes and spreadsheet formulas", () => {
  assert.equal(csvCell('Studio "North"'), '"Studio ""North"""');
  assert.equal(csvCell("=HYPERLINK(\"https://bad\")"), '"\'=HYPERLINK(""https://bad"")"');
});

test("client import is idempotent by preserved legacy ID", async () => {
  const record = { legacyId: "cli_saved", id: "cli_saved", toJSON: () => ({ name: "Saved client" }) };
  let creates = 0;
  const fakeModel = {
    findOne: () => ({ select: async () => record }),
    create: async () => { creates += 1; },
  };
  const res = response();
  let failure;
  await createWorkspaceHandlers("clients", fakeModel).create(
    { body: { id: "cli_saved", legacyId: "cli_saved", name: "Saved client" } },
    res,
    (error) => { failure = error; },
  );
  assert.equal(failure, undefined);
  assert.equal(creates, 0);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.id, "cli_saved");
});

test("client CRUD creates a Mongo-shaped record and records the authenticated admin", async () => {
  const record = { id: "client-1", name: "New client", toJSON: () => ({ name: "New client" }) };
  let auditEntry;
  const fakeModel = { findOne: async () => null, create: async () => record };
  const fakeActivity = { create: async (entry) => { auditEntry = entry; } };
  const res = response();
  let failure;
  await createWorkspaceHandlers("clients", fakeModel, { Activity: fakeActivity }).create(
    { body: { name: "New client" }, admin: { _id: "admin-1" } }, res, (error) => { failure = error; },
  );
  assert.equal(failure, undefined);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.id, "client-1");
  assert.equal(auditEntry.actor, "admin-1");
  assert.equal(auditEntry.action, "created");
  assert.equal(auditEntry.entityType, "client");
});

test("workspace create rejects unsupported mass-assignment fields", async () => {
  const res = response();
  let failure;
  await createWorkspaceHandlers("clients", {}).create(
    { body: { name: "Client", role: "superadmin" } },
    res,
    (error) => { failure = error; },
  );
  assert.equal(failure?.status, 400);
  assert.match(failure.message, /Unsupported field/);
});

test("workspace list applies search, status and bounded pagination", async () => {
  let receivedFilter;
  let receivedSkip;
  const rows = [{ legacyId: "tm_1", id: "tm_1", toJSON: () => ({ name: "Ada" }) }];
  const query = {
    sort() { return this; },
    skip(value) { receivedSkip = value; return this; },
    limit() { return this; },
    select() { return Promise.resolve(rows); },
  };
  const fakeModel = {
    find(filter) { receivedFilter = filter; return query; },
    countDocuments: async () => 1,
  };
  const res = response();
  let failure;
  await createWorkspaceHandlers("team", fakeModel).list(
    { query: { search: "Ada", status: "active", page: "2", limit: "10" } },
    res,
    (error) => { failure = error; },
  );
  assert.equal(failure, undefined);
  assert.equal(receivedSkip, 10);
  assert.equal(receivedFilter.status, "active");
  assert.ok(receivedFilter.$or.some((condition) => condition.name));
  assert.deepEqual(res.body.pagination, { total: 1, page: 2, pages: 1 });
});

test("duplicate client email returns conflict without creating a second record", async () => {
  let creates = 0;
  const fakeModel = {
    findOne: async () => ({ id: "existing-client" }),
    create: async () => { creates += 1; },
  };
  const res = response();
  let failure;
  await createWorkspaceHandlers("clients", fakeModel).create(
    { body: { name: "Another person", email: "same@example.com" } },
    res,
    (error) => { failure = error; },
  );
  assert.equal(failure?.status, 409);
  assert.equal(creates, 0);
});

test("client deletion is blocked while a project references it", async () => {
  const client = { id: "client-id", legacyId: "cli_1", deleteOne: async () => assert.fail("must not delete linked client"), toJSON: () => ({}) };
  const fakeClientModel = { findOne: () => ({ select: async () => client }) };
  const fakeProjectModel = { exists: async () => true };
  const res = response();
  let failure;
  await createWorkspaceHandlers("clients", fakeClientModel, { Project: fakeProjectModel }).remove(
    { params: { id: "cli_1" } }, res, (error) => { failure = error; },
  );
  assert.equal(failure?.status, 409);
  assert.match(failure.message, /linked projects/);
});

test("project deletion archives instead of hard-deleting", async () => {
  const project = { id: "project-id", legacyId: "prj_1", archived: false, status: "active", save: async () => {}, toJSON: () => ({}) };
  const fakeProjectModel = { findOne: () => ({ select: async () => project }) };
  let auditEntry;
  const fakeActivity = { create: async (entry) => { auditEntry = entry; } };
  const res = response();
  let failure;
  await createWorkspaceHandlers("projects", fakeProjectModel, { Activity: fakeActivity }).remove(
    { params: { id: "prj_1" }, admin: { _id: "admin-1" } }, res, (error) => { failure = error; },
  );
  assert.equal(failure, undefined);
  assert.equal(project.archived, true);
  assert.equal(project.status, "archived");
  assert.equal(res.body.data.archived, true);
  assert.equal(auditEntry.action, "archived");
});

test("workspace routes enforce authentication and per-resource permissions", () => {
  assert.ok(workspaceRoutes.stack.some((layer) => layer.handle.requiresAuthentication), "router-level authentication middleware is installed");
  const routes = workspaceRoutes.stack.filter((layer) => layer.route);
  assert.ok(routes.length >= 18);
  for (const layer of routes) {
    assert.ok(layer.route.stack.some((entry) => entry.handle.requiredPermission), `${layer.route.path} has a permission guard`);
  }
});
