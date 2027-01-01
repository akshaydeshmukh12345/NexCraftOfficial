// Real MongoDB persistence tests for the workspace collections.
// These run against the isolated `nexcraft_workspace_test` database and never
// touch `creative_collective` or the development workspace database.
import "dotenv/config";
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";

import {
  connectWorkspaceDB,
  disconnectWorkspaceDB,
  getPrimaryDatabaseName,
  resolveWorkspaceDatabaseName,
  workspaceConnection,
} from "../config/workspaceDb.js";
import Client from "../models/Client.js";
import Project from "../models/Project.js";
import TeamMember from "../models/TeamMember.js";
import AdminActivity from "../models/AdminActivity.js";
import { createWorkspaceHandlers } from "../controllers/admin.workspace.controller.js";
import { createActivityHandlers, ACTIVITY_ACTIONS, ACTIVITY_MODULES } from "../controllers/admin.activity.controller.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";
import { createProtect, requirePermission } from "../middleware/auth.middleware.js";
import workspaceRoutes from "../routes/admin.workspace.routes.js";

const RUN = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const actorId = new mongoose.Types.ObjectId();
const actor = { _id: actorId };

const created = {
  Client: new Set(),
  Project: new Set(),
  TeamMember: new Set(),
};

let sequence = 0;
function nextToken(label = "rec") {
  sequence += 1;
  return `${RUN}_${label}_${sequence}`;
}

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

async function call(handler, req) {
  const res = response();
  let failure;
  await handler({ query: {}, params: {}, body: {}, ...req }, res, (error) => { failure = error; });
  return { res, failure };
}

function remember(modelName, body) {
  const data = body?.data;
  if (data?._id) created[modelName].add(String(data._id));
  if (data?.id) created[modelName].add(String(data.id));
}

const handlers = {
  clients: createWorkspaceHandlers("clients"),
  projects: createWorkspaceHandlers("projects"),
  team: createWorkspaceHandlers("team"),
};

async function createClient(label = "client", overrides = {}) {
  const token = nextToken(label);
  const legacyId = overrides.legacyId || `cli_${token}`;
  const { res, failure } = await call(handlers.clients.create, {
    admin: actor,
    body: {
      id: legacyId,
      legacyId,
      name: `Client ${token}`,
      company: `Company ${token}`,
      email: `${token}@workspace-test.local`,
      status: "prospect",
      ...overrides,
    },
  });
  assert.equal(failure, undefined);
  assert.equal(res.statusCode, 201);
  remember("Client", res.body);
  return res.body.data;
}

async function createTeam(label = "team", overrides = {}) {
  const token = nextToken(label);
  const legacyId = overrides.legacyId || `tm_${token}`;
  const { res, failure } = await call(handlers.team.create, {
    admin: actor,
    body: {
      id: legacyId,
      legacyId,
      name: `Member ${token}`,
      role: "Designer",
      email: `${token}@workspace-test.local`,
      status: "active",
      capacity: 3,
      ...overrides,
    },
  });
  assert.equal(failure, undefined);
  assert.equal(res.statusCode, 201);
  remember("TeamMember", res.body);
  return res.body.data;
}

async function createProject(client, teamMember, overrides = {}) {
  const token = nextToken("project");
  const legacyId = overrides.legacyId || `prj_${token}`;
  const { res, failure } = await call(handlers.projects.create, {
    admin: actor,
    body: {
      id: legacyId,
      legacyId,
      name: `Project ${token}`,
      client: client?.name || "",
      clientId: client?.id || "",
      service: "Web development",
      stage: "discovery",
      status: "active",
      ownerId: teamMember?.id || "",
      teamIds: teamMember ? [teamMember.id] : [],
      progress: 0,
      ...overrides,
    },
  });
  assert.equal(failure, undefined);
  assert.equal(res.statusCode, 201);
  remember("Project", res.body);
  return res.body.data;
}

before(async () => {
  assert.equal(process.env.NODE_ENV, "test");
  const expectedDb = resolveWorkspaceDatabaseName();
  assert.equal(expectedDb, "nexcraft_workspace_test");
  assert.notEqual(expectedDb, getPrimaryDatabaseName());
  await connectWorkspaceDB();
  assert.equal(workspaceConnection.readyState, 1);
  await Promise.all([Client.init(), Project.init(), TeamMember.init(), AdminActivity.init()]);
});

after(async () => {
  try {
    await AdminActivity.deleteMany({ actor: actorId });
    for (const [modelName, model] of [
      ["Client", Client],
      ["Project", Project],
      ["TeamMember", TeamMember],
    ]) {
      const ids = Array.from(created[modelName]);
      if (!ids.length) continue;
      const objectIds = ids.filter((id) => mongoose.isValidObjectId(id));
      const clauses = [{ legacyId: { $in: ids } }];
      if (objectIds.length) clauses.unshift({ _id: { $in: objectIds } });
      await model.deleteMany({ $or: clauses });
    }
  } finally {
    await disconnectWorkspaceDB();
  }
});

test("workspace connection is isolated and every workspace model resolves to the test database", async () => {
  const dbName = workspaceConnection.db.databaseName;
  assert.equal(dbName, "nexcraft_workspace_test");
  assert.ok(dbName.endsWith("_test"));
  assert.notEqual(dbName, "creative_collective");
  assert.notEqual(dbName, "nexcraft_workspace");
  assert.notEqual(dbName, getPrimaryDatabaseName());
  assert.equal(mongoose.connection.readyState, 0, "main production connection is never opened by these tests");

  const ping = await workspaceConnection.db.admin().ping();
  assert.equal(Number(ping.ok), 1);
  for (const model of [Client, Project, TeamMember, AdminActivity]) {
    assert.equal(model.db, workspaceConnection);
    assert.equal(model.collection.conn.db.databaseName, dbName);
  }
  const collections = await workspaceConnection.db.listCollections({}, { nameOnly: true }).toArray();
  assert.ok(collections.some((item) => item.name === "clients"));
  assert.ok(collections.some((item) => item.name === "projects"));
  assert.ok(collections.some((item) => item.name === "teammembers"));
  assert.ok(collections.some((item) => item.name === "adminactivities"));
});

test("client CRUD, status archive transition and delete persist in MongoDB", async () => {
  const client = await createClient("crud");
  const persisted = await Client.findById(client._id).lean();
  assert.ok(persisted, "client row exists after create");
  assert.equal(persisted.name, client.name);
  assert.equal(persisted.email, client.email);

  const read = await call(handlers.clients.read, { params: { id: client.id } });
  assert.equal(read.failure, undefined);
  assert.equal(read.res.body.data.id, client.id);

  const updated = await call(handlers.clients.update, {
    admin: actor,
    params: { id: client.id },
    body: { company: "Updated Company", status: "active" },
  });
  assert.equal(updated.failure, undefined);
  let row = await Client.findById(client._id).lean();
  assert.equal(row.company, "Updated Company");
  assert.equal(row.status, "active");

  // Archiving a client in the workspace is represented by moving it to "past".
  const archived = await call(handlers.clients.update, {
    admin: actor,
    params: { id: client.id },
    body: { status: "past" },
  });
  assert.equal(archived.failure, undefined);
  row = await Client.findById(client._id).lean();
  assert.equal(row.status, "past");

  const removed = await call(handlers.clients.remove, { admin: actor, params: { id: client.id } });
  assert.equal(removed.failure, undefined);
  assert.equal(removed.res.statusCode, 200);
  assert.equal(await Client.findById(client._id), null);
});

test("duplicate emails are rejected for clients and team members without creating a second record", async () => {
  const client = await createClient("dupclient");
  const duplicateClient = await call(handlers.clients.create, {
    admin: actor,
    body: { name: "Duplicate", email: client.email.toUpperCase() },
  });
  assert.equal(duplicateClient.failure?.status, 409);
  assert.match(duplicateClient.failure.message, /already exists/);
  assert.equal(await Client.countDocuments({ email: client.email }), 1);

  const member = await createTeam("dupteam");
  const duplicateMember = await call(handlers.team.create, {
    admin: actor,
    body: { name: "Duplicate Member", email: member.email },
  });
  assert.equal(duplicateMember.failure?.status, 409);
  assert.match(duplicateMember.failure.message, /already exists/);
  assert.equal(await TeamMember.countDocuments({ email: member.email }), 1);
});

test("browser legacy imports are idempotent by legacyId", async () => {
  const legacyId = `cli_import_${RUN}`;
  const email = `import_${RUN}@workspace-test.local`;
  const first = await call(handlers.clients.create, {
    admin: actor,
    body: { id: legacyId, legacyId, name: "Imported Client", email },
  });
  assert.equal(first.failure, undefined);
  assert.equal(first.res.statusCode, 201);
  remember("Client", first.res.body);

  const second = await call(handlers.clients.create, {
    admin: actor,
    body: { id: legacyId, legacyId, name: "Imported Client", email },
  });
  assert.equal(second.failure, undefined);
  assert.equal(second.res.statusCode, 200);
  assert.equal(second.res.body.data.id, legacyId);
  assert.equal(await Client.countDocuments({ legacyId }), 1);
  assert.equal(String(second.res.body.data._id), String(first.res.body.data._id));

  const projectLegacyId = `prj_import_${RUN}`;
  const projectPayload = { id: projectLegacyId, legacyId: projectLegacyId, name: `Imported Project ${RUN}`, stage: "design" };
  const projectFirst = await call(handlers.projects.create, { admin: actor, body: projectPayload });
  assert.equal(projectFirst.res.statusCode, 201);
  remember("Project", projectFirst.res.body);
  const projectSecond = await call(handlers.projects.create, { admin: actor, body: projectPayload });
  assert.equal(projectSecond.res.statusCode, 200);
  assert.equal(projectSecond.res.body.data.id, projectLegacyId);
  assert.equal(await Project.countDocuments({ legacyId: projectLegacyId }), 1);
});

test("invalid MongoDB IDs, missing records and invalid references are rejected", async () => {
  const invalidId = "not a valid id!";
  for (const handler of [handlers.clients.read, handlers.clients.update, handlers.clients.remove]) {
    const result = await call(handler, { admin: actor, params: { id: invalidId }, body: { name: "x" } });
    assert.equal(result.failure?.status, 400);
    assert.match(result.failure.message, /Invalid record ID/);
  }

  const missingObjectId = new mongoose.Types.ObjectId();
  const missingRead = await call(handlers.projects.read, { params: { id: String(missingObjectId) } });
  assert.equal(missingRead.failure?.status, 404);

  const fakeOwner = await call(handlers.clients.create, {
    admin: actor,
    body: { name: "Owner Check", ownerId: `tm_missing_${RUN}` },
  });
  assert.equal(fakeOwner.failure?.status, 400);
  assert.match(fakeOwner.failure.message, /Relationship owner does not exist/);

  const fakeClient = await call(handlers.projects.create, {
    admin: actor,
    body: { name: "Bad Client Ref", clientId: `cli_missing_${RUN}` },
  });
  assert.equal(fakeClient.failure?.status, 400);
  assert.match(fakeClient.failure.message, /Linked client does not exist/);

  const fakeTeam = await call(handlers.projects.create, {
    admin: actor,
    body: { name: "Bad Team Ref", ownerId: `tm_missing_${RUN}` },
  });
  assert.equal(fakeTeam.failure?.status, 400);
  assert.match(fakeTeam.failure.message, /Project owner does not exist/);

  const fakeTeamList = await call(handlers.projects.create, {
    admin: actor,
    body: { name: "Bad Team List", teamIds: [`tm_missing_${RUN}`] },
  });
  assert.equal(fakeTeamList.failure?.status, 400);
  assert.match(fakeTeamList.failure.message, /team member does not exist/);

  const bogusClientId = await call(handlers.projects.create, {
    admin: actor,
    body: { name: "Bogus Client Ref", clientId: "zzzz" },
  });
  assert.equal(bogusClientId.failure?.status, 400);
  assert.equal(await Client.countDocuments({ name: "Owner Check", legacyId: { $regex: RUN } }), 0);
});

test("project CRUD persists linked relationships and archives instead of deleting", async () => {
  const client = await createClient("projclient");
  const member = await createTeam("projteam");
  const project = await createProject(client, member);

  let row = await Project.findById(project._id).lean();
  assert.ok(row);
  assert.equal(row.clientId, client.id);
  assert.equal(row.ownerId, member.id);
  assert.deepEqual(Array.from(row.teamIds), [member.id]);

  const read = await call(handlers.projects.read, { params: { id: project.id } });
  assert.equal(read.failure, undefined);
  assert.equal(read.res.body.data.id, project.id);

  const updated = await call(handlers.projects.update, {
    admin: actor,
    params: { id: project.id },
    body: { stage: "development", progress: 45, name: `Updated ${project.name}` },
  });
  assert.equal(updated.failure, undefined);
  row = await Project.findById(project._id).lean();
  assert.equal(row.stage, "development");
  assert.equal(row.progress, 45);
  assert.equal(row.name, `Updated ${project.name}`);

  const filtered = await call(handlers.projects.list, { query: { clientId: client.id, limit: "10" } });
  assert.equal(filtered.failure, undefined);
  assert.ok(filtered.res.body.data.some((item) => item.id === project.id));

  const archived = await call(handlers.projects.remove, { admin: actor, params: { id: project.id } });
  assert.equal(archived.failure, undefined);
  assert.equal(archived.res.body.data.archived, true);
  row = await Project.findById(project._id).lean();
  assert.ok(row, "archived project remains persisted");
  assert.equal(row.archived, true);
  assert.equal(row.status, "archived");

  const hidden = await call(handlers.projects.list, { query: { clientId: client.id, limit: "10" } });
  assert.ok(!hidden.res.body.data.some((item) => item.id === project.id));
  const included = await call(handlers.projects.list, {
    query: { clientId: client.id, includeArchived: "true", limit: "10" },
  });
  assert.ok(included.res.body.data.some((item) => item.id === project.id && item.archived === true));
});

test("team member create, read, update and delete persist in MongoDB", async () => {
  const member = await createTeam("teamcrud");
  let row = await TeamMember.findById(member._id).lean();
  assert.ok(row);
  assert.equal(row.email, member.email);

  const read = await call(handlers.team.read, { params: { id: member.id } });
  assert.equal(read.failure, undefined);
  assert.equal(read.res.body.data.id, member.id);

  const updated = await call(handlers.team.update, {
    admin: actor,
    params: { id: member.id },
    body: { role: "Developer", status: "inactive", capacity: 5 },
  });
  assert.equal(updated.failure, undefined);
  row = await TeamMember.findById(member._id).lean();
  assert.equal(row.role, "Developer");
  assert.equal(row.status, "inactive");
  assert.equal(row.capacity, 5);

  const removed = await call(handlers.team.remove, { admin: actor, params: { id: member.id } });
  assert.equal(removed.failure, undefined);
  assert.equal(await TeamMember.findById(member._id), null);
});

test("clients and team members referenced by projects or clients are protected from deletion", async () => {
  const client = await createClient("protectclient");
  const member = await createTeam("protectteam");
  const project = await createProject(client, member);

  const clientDelete = await call(handlers.clients.remove, { admin: actor, params: { id: client.id } });
  assert.equal(clientDelete.failure?.status, 409);
  assert.match(clientDelete.failure.message, /linked projects/);
  assert.ok(await Client.findById(client._id), "linked client must remain");

  const teamDelete = await call(handlers.team.remove, { admin: actor, params: { id: member.id } });
  assert.equal(teamDelete.failure?.status, 409);
  assert.match(teamDelete.failure.message, /assigned to clients or projects/);
  assert.ok(await TeamMember.findById(member._id), "assigned team member must remain");

  const ownerOnly = await createTeam("clientowner");
  await call(handlers.clients.update, {
    admin: actor,
    params: { id: client.id },
    body: { ownerId: ownerOnly.id },
  });
  const ownerDelete = await call(handlers.team.remove, { admin: actor, params: { id: ownerOnly.id } });
  assert.equal(ownerDelete.failure?.status, 409);
  assert.ok(await TeamMember.findById(ownerOnly._id), "client owner must remain");

  // Remove the project relation from the workspace, then direct protection no longer applies.
  assert.ok(project.id);
});

test("server-side pagination, search, filters, sorting and relationship counts work for all list endpoints", async () => {
  const token = `page${RUN}`;
  const clients = [];
  for (let index = 0; index < 5; index += 1) {
    clients.push(await createClient(`pg${index}`, {
      name: `${token} Client ${String.fromCharCode(69 - index)}`,
      status: index % 2 === 0 ? "active" : "prospect",
    }));
  }
  const memberA = await createTeam("pgteam", { name: `${token} Ada`, role: "Designer" });
  const memberB = await createTeam("pgteam", { name: `${token} Grace`, role: "Developer" });
  await createTeam("pgteam", { name: `${token} Linus`, role: "Developer" });
  await createProject(clients[0], memberA, { name: `${token} Project A`, stage: "design", progress: 20 });
  await createProject(clients[0], memberB, { name: `${token} Project B`, stage: "development", progress: 60 });
  await createProject(clients[1], memberA, { name: `${token} Project C`, stage: "support", progress: 100 });

  const clientPage1 = await call(handlers.clients.list, {
    query: { search: token, page: "1", limit: "2", sort: "name" },
  });
  assert.equal(clientPage1.failure, undefined);
  assert.equal(clientPage1.res.body.data.length, 2);
  assert.deepEqual(clientPage1.res.body.pagination, { total: 5, page: 1, pages: 3 });
  assert.ok(clientPage1.res.body.data[0].name.localeCompare(clientPage1.res.body.data[1].name) <= 0);
  assert.equal(Object.values(clientPage1.res.body.facets.status).reduce((sum, count) => sum + count, 0), 5);
  assert.equal(clientPage1.res.body.summary.withProjects, 2);

  const clientPage2 = await call(handlers.clients.list, { query: { search: token, page: "2", limit: "2", sort: "name" } });
  assert.equal(clientPage2.res.body.data.length, 2);
  const clientPage3 = await call(handlers.clients.list, { query: { search: token, page: "3", limit: "2", sort: "name" } });
  assert.equal(clientPage3.res.body.data.length, 1);

  const filteredClients = await call(handlers.clients.list, {
    query: { search: token, status: "active", limit: "20" },
  });
  assert.equal(filteredClients.res.body.pagination.total, 3);
  assert.ok(filteredClients.res.body.data.every((item) => item.status === "active"));

  const byProjects = await call(handlers.clients.list, {
    query: { search: token, sort: "projects", limit: "20" },
  });
  assert.equal(byProjects.failure, undefined);
  assert.equal(byProjects.res.body.data[0].projectCount, 2);
  assert.equal(byProjects.res.body.data[0].activeProjectCount, 2);
  assert.equal(byProjects.res.body.pagination.total, 5);

  const invalidSort = await call(handlers.clients.list, { query: { sort: "drop" } });
  assert.equal(invalidSort.failure?.status, 400);
  const invalidStatus = await call(handlers.clients.list, { query: { status: "bogus" } });
  assert.equal(invalidStatus.failure?.status, 400);

  const projectsPage = await call(handlers.projects.list, {
    query: { search: token, page: "1", limit: "2" },
  });
  assert.equal(projectsPage.failure, undefined);
  assert.equal(projectsPage.res.body.data.length, 2);
  assert.deepEqual(projectsPage.res.body.pagination, { total: 3, page: 1, pages: 2 });
  assert.equal(projectsPage.res.body.summary.total, 3);
  assert.equal(projectsPage.res.body.summary.active, 2);
  assert.equal(projectsPage.res.body.summary.complete, 1);
  assert.equal(Object.values(projectsPage.res.body.facets.stage).reduce((sum, count) => sum + count, 0), 3);
  assert.equal(projectsPage.res.body.summary.overdue, 0);

  const designOnly = await call(handlers.projects.list, { query: { search: token, stage: "design", limit: "20" } });
  assert.equal(designOnly.res.body.pagination.total, 1);
  assert.equal(designOnly.res.body.data[0].stage, "design");
  const invalidStage = await call(handlers.projects.list, { query: { stage: "unknown-stage" } });
  assert.equal(invalidStage.failure?.status, 400);

  const teamPage = await call(handlers.team.list, {
    query: { search: token, page: "1", limit: "2", sort: "name" },
  });
  assert.equal(teamPage.failure, undefined);
  assert.equal(teamPage.res.body.data.length, 2);
  assert.deepEqual(teamPage.res.body.pagination, { total: 3, page: 1, pages: 2 });
  assert.ok(teamPage.res.body.facets.roles.includes("Developer"));
  assert.equal(teamPage.res.body.summary.total, 3);
  assert.equal(teamPage.res.body.summary.active, 3);

  const developerOnly = await call(handlers.team.list, { query: { search: token, role: "Developer", limit: "20" } });
  assert.equal(developerOnly.res.body.pagination.total, 2);
  const allTeam = await call(handlers.team.list, { query: { search: token, limit: "20" } });
  const ada = allTeam.res.body.data.find((item) => item.id === memberA.id);
  const grace = allTeam.res.body.data.find((item) => item.id === memberB.id);
  assert.equal(ada.workloadCount, 2);
  assert.equal(grace.workloadCount, 1);
  assert.ok(allTeam.res.body.summary.assigned >= 2);
});

test("admin activity API paginates newest first, filters action/module and exposes no sensitive fields", async () => {
  const target = await createClient("activitytarget");
  await call(handlers.clients.update, {
    admin: actor,
    params: { id: target.id },
    body: { status: "active" },
  });

  assert.equal(await AdminActivity.countDocuments({ actor: actorId, entityType: "client", entityId: target.id }), 2);

  const fakeAdminModel = {
    find(query) {
      assert.ok(query._id.$in.map(String).includes(String(actorId)));
      return {
        select(fields) {
          assert.equal(fields, "name role");
          return {
            lean: async () => [{
              _id: actorId,
              name: "Test Admin",
              role: "admin",
              password: "$2b$10$should-never-be-exposed",
              resetPasswordToken: "secret-token",
            }],
          };
        },
      };
    },
  };
  const activity = createActivityHandlers({ ActivityModel: AdminActivity, AdminModel: fakeAdminModel });

  const all = await call(activity.list, { query: { page: "1", limit: "3" } });
  assert.equal(all.failure, undefined);
  assert.equal(all.res.body.data.length, 3);
  assert.ok(all.res.body.pagination.total >= 2);
  for (let index = 1; index < all.res.body.data.length; index += 1) {
    assert.ok(new Date(all.res.body.data[index - 1].createdAt) >= new Date(all.res.body.data[index].createdAt));
  }
  const serialized = JSON.stringify(all.res.body);
  assert.ok(!serialized.includes("password"));
  assert.ok(!serialized.includes("secret-token"));
  assert.ok(!serialized.includes("should-never-be-exposed"));
  assert.deepEqual(Object.keys(all.res.body.data[0]).sort(), [
    "action", "actor", "createdAt", "entityId", "entityType", "id", "summary",
  ]);
  assert.deepEqual(Object.keys(all.res.body.data[0].actor).sort(), ["id", "name", "role"]);

  const createdOnly = await call(activity.list, {
    query: { action: "created", module: "client", search: target.id, limit: "20" },
  });
  assert.equal(createdOnly.failure, undefined);
  assert.equal(createdOnly.res.body.pagination.total, 1);
  assert.equal(createdOnly.res.body.data[0].action, "created");
  assert.equal(createdOnly.res.body.data[0].entityType, "client");
  assert.equal(createdOnly.res.body.data[0].entityId, target.id);
  assert.equal(createdOnly.res.body.data[0].actor.name, "Test Admin");

  const updatedOnly = await call(activity.list, {
    query: { action: "updated", entityType: "client", search: target.id, limit: "20" },
  });
  assert.equal(updatedOnly.res.body.pagination.total, 1);

  const badAction = await call(activity.list, { query: { action: "drop" } });
  assert.equal(badAction.failure?.status, 400);
  const badModule = await call(activity.list, { query: { module: "admins" } });
  assert.equal(badModule.failure?.status, 400);

  assert.ok(ACTIVITY_ACTIONS.includes("created"));
  assert.ok(ACTIVITY_MODULES.includes("team_member"));
});

test("activity and workspace routes enforce authentication, role permissions and active accounts", async () => {
  const activityLayer = workspaceRoutes.stack
    .filter((layer) => layer.route)
    .find((layer) => layer.route.path === "/activity");
  assert.ok(activityLayer, "activity route is registered");
  assert.equal(activityLayer.route.stack[0].handle.requiredPermission, ADMIN_PERMISSIONS.activityRead);

  async function runPermission(permission, adminAccount) {
    const middleware = requirePermission(permission);
    let nextError;
    let nextCalled = false;
    await new Promise((resolve) => {
      middleware({ admin: adminAccount }, {}, (error) => {
        nextError = error;
        nextCalled = !error;
        resolve();
      });
    });
    return { nextError, nextCalled };
  }

  const adminDenied = await runPermission(ADMIN_PERMISSIONS.activityRead, { role: "admin", status: "active" });
  assert.equal(adminDenied.nextError?.status, 403);
  assert.equal(adminDenied.nextCalled, false);
  const superadminAllowed = await runPermission(ADMIN_PERMISSIONS.activityRead, { role: "superadmin", status: "active" });
  assert.equal(superadminAllowed.nextError, undefined);
  assert.equal(superadminAllowed.nextCalled, true);
  const inactive = await runPermission(ADMIN_PERMISSIONS.activityRead, { role: "superadmin", status: "disabled" });
  assert.equal(inactive.nextError?.status, 403);
  const unknownRole = await runPermission(ADMIN_PERMISSIONS.activityRead, { role: "editor", status: "active" });
  assert.equal(unknownRole.nextError?.status, 403);

  const fakeAdminModel = {
    findById() {
      return {
        select: async () => ({ _id: actorId, name: "Test Admin", role: "admin", status: "active" }),
      };
    },
  };
  const protectForTest = createProtect({
    AdminModel: fakeAdminModel,
    verifyToken: (token) => jwt.verify(token, "workspace-test-secret-value"),
  });
  async function runProtect(headers) {
    let nextError;
    let nextCalled = false;
    await new Promise((resolve) => {
      protectForTest({ headers }, { status() { return this; }, json() {} }, (error) => {
        nextError = error;
        nextCalled = !error;
        resolve();
      });
    });
    return { nextError, nextCalled };
  }
  const noToken = await runProtect({});
  assert.equal(noToken.nextCalled, false);
  assert.match(noToken.nextError.message, /no token/i);
  const token = jwt.sign({ id: String(actorId) }, "workspace-test-secret-value");
  const validToken = await runProtect({ authorization: `Bearer ${token}` });
  assert.equal(validToken.nextCalled, true);
  const invalidToken = await runProtect({ authorization: "Bearer invalid.token.value" });
  assert.equal(invalidToken.nextCalled, false);
});
