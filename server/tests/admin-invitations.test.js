import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

import app from "../app.js";
import Admin from "../models/Admin.js";
import AdminInvitation from "../models/AdminInvitation.js";
import ApiError from "../utils/ApiError.js";
import { createInvitationHandlers } from "../controllers/admin.invitations.controller.js";
import {
  claimInvitation,
  createInvitationRecord,
  finalizeInvitationClaim,
  hashInvitationToken,
  INVITATION_TTL_MS,
  invitationStatus,
  validateInvitation,
} from "../services/admin-invitation.service.js";
import { validateInvitationCreatePayload } from "../validators/auth.validator.js";

process.env.JWT_SECRET ||= "test-only-secret-long-enough-for-hmac";
process.env.INVITATION_HASH_SECRET ||= "test-only-invitation-hash-secret";

const OWNER_ID = "507f1f77bcf86cd799439011";
const MEMBER_ID = "507f1f77bcf86cd799439012";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

function clone(value) {
  return value === undefined || value === null ? value : structuredClone(value);
}

function matchesFilter(row, filter) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = row[key];

    if (expected && typeof expected === "object" && !(expected instanceof Date)) {
      if ("$gt" in expected) {
        return actual instanceof Date && actual.getTime() > expected.$gt.getTime();
      }
      if ("$exists" in expected) {
        return (actual !== undefined) === expected.$exists;
      }
      return false;
    }
    if (expected === null) {
      return actual === null || actual === undefined;
    }
    return actual === expected;
  });
}

class FakeInvitationModel {
  rows = [];
  counter = 0;

  async create(input) {
    const entries = Array.isArray(input) ? input : [input];
    return entries.map((data) => {
      this.counter += 1;
      const row = {
        _id: `507f1f77bcf86cd7994390${String(this.counter).padStart(2, "0")}`,
        createdAt: new Date(),
        usedAt: null,
        acceptedBy: null,
        revokedAt: null,
        revokedBy: null,
        ...clone(data),
      };
      this.rows.push(row);
      return clone(row);
    });
  }

  find(query = {}) {
    const result = this.rows.filter((row) => matchesFilter(row, query)).map(clone);
    return {
      select() {
        return {
          sort: async () =>
            result.sort((left, right) => {
              const diff = new Date(right.createdAt) - new Date(left.createdAt);
              return diff || String(right._id).localeCompare(String(left._id));
            }),
        };
      },
    };
  }

  async findOne(filter) {
    return clone(this.rows.find((row) => matchesFilter(row, filter)));
  }

  async findById(id) {
    return clone(this.rows.find((row) => row._id === String(id)));
  }

  async findOneAndUpdate(filter, update) {
    const row = this.rows.find((entry) => matchesFilter(entry, filter));
    if (!row) return null;
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return clone(row);
  }

  async updateOne(filter, update) {
    const row = this.rows.find((entry) => matchesFilter(entry, filter));
    if (!row) return { matchedCount: 0 };
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return { matchedCount: 1 };
  }
}

function createAdminModel(existingEmails = []) {
  const accounts = existingEmails.map((email, index) => ({
    _id: `507f1f77bcf86cd7994391${String(index).padStart(2, "0")}`,
    email,
    role: "admin",
    status: "active",
  }));
  return {
    accounts,
    async exists(query) {
      return accounts.find((account) => account.email === query.email) || null;
    },
  };
}

function invoke(handler, req = {}) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        resolve({ status: this.statusCode, body: payload });
        return this;
      },
    };
    handler(req, res, (error) => resolve({ error, status: error?.status }));
  });
}

function ownerRequest(overrides = {}) {
  return {
    admin: { _id: OWNER_ID, role: "superadmin", status: "active" },
    ...overrides,
  };
}

function createHandlerHarness({ existingEmails = [], clock = new Date("2026-12-18T10:00:00Z") } = {}) {
  const InvitationModel = new FakeInvitationModel();
  const AdminModel = createAdminModel(existingEmails);
  const sentEmails = [];
  const state = { clock };

  const handlers = createInvitationHandlers({
    InvitationModel,
    AdminModel,
    sendInvitationEmail: async (message) => {
      sentEmails.push({ ...message, at: new Date(state.clock) });
      return { sent: true };
    },
    now: () => new Date(state.clock),
  });

  return { InvitationModel, AdminModel, handlers, sentEmails, state };
}

test("invitation validation payload enforces permitted roles and assignable permissions", () => {
  const payload = validateInvitationCreatePayload({
    email: "Member@Example.Test",
    role: "team_member",
    permissions: ["enquiries:read", "enquiries:read"],
  });
  assert.deepEqual(payload, {
    email: "member@example.test",
    role: "team_member",
    permissions: ["enquiries:read"],
  });
  assert.deepEqual(validateInvitationCreatePayload({ email: "admin@example.test", role: "admin" }), {
    email: "admin@example.test",
    role: "admin",
    permissions: [],
  });
  assert.throws(
    () =>
      validateInvitationCreatePayload({
        email: "member@example.test",
        role: "team_member",
        permissions: ["accounts:manage"],
      }),
    (error) => error instanceof ApiError && /cannot be assigned/.test(error.message),
  );
  assert.throws(
    () =>
      validateInvitationCreatePayload({
        email: "admin@example.test",
        role: "admin",
        permissions: ["enquiries:read"],
      }),
    (error) => error instanceof ApiError && /only be assigned to team members/.test(error.message),
  );
  assert.throws(
    () => validateInvitationCreatePayload({ email: "person@example.test", role: "not-a-role" }),
    (error) => error instanceof ApiError && error.status === 400,
  );
});

test("Owner invitation generation stores only an HMAC hash, sets expiry, and returns a copyable token", async () => {
  const harness = createHandlerHarness();
  const response = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: {
      email: "Member@Example.Test",
      role: "team_member",
      permissions: ["enquiries:read"],
    },
  });

  assert.equal(response.error, undefined);
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.match(response.body.data.invitationToken, /^[a-f0-9]{64}$/);
  assert.equal(response.body.data.email, "member@example.test");
  assert.equal(response.body.data.role, "team_member");
  assert.deepEqual(response.body.data.permissions, ["enquiries:read"]);
  assert.equal(response.body.data.status, "active");
  assert.equal(response.body.data.emailSent, true);

  assert.equal(harness.InvitationModel.rows.length, 1);
  const storedRow = harness.InvitationModel.rows[0];
  assert.equal(storedRow.tokenHash, hashInvitationToken(response.body.data.invitationToken));
  assert.notEqual(storedRow.tokenHash, response.body.data.invitationToken);
  assert.equal(JSON.stringify(storedRow).includes(response.body.data.invitationToken), false);
  assert.equal(
    new Date(storedRow.expiresAt).getTime() - harness.state.clock.getTime(),
    INVITATION_TTL_MS,
  );
  assert.equal(storedRow.createdBy, OWNER_ID);

  assert.equal(harness.sentEmails.length, 1);
  assert.equal(harness.sentEmails[0].email, "member@example.test");
  assert.equal(harness.sentEmails[0].token, response.body.data.invitationToken);

  const valid = await validateInvitation({
    InvitationModel: harness.InvitationModel,
    token: response.body.data.invitationToken,
    email: "member@example.test",
    now: harness.state.clock,
  });
  assert.equal(valid.email, "member@example.test");

  await assert.rejects(
    validateInvitation({
      InvitationModel: harness.InvitationModel,
      token: response.body.data.invitationToken,
      email: "someone-else@example.test",
      now: harness.state.clock,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );

  // Listing invitations never exposes the token hash.
  const listed = await invoke(harness.handlers.listInvitations, ownerRequest());
  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);
  assert.equal("tokenHash" in listed.body.data[0], false);
  assert.equal("invitationToken" in listed.body.data[0], false);
});

test("invitation creation rejects duplicate active invitations and existing admin emails", async () => {
  const harness = createHandlerHarness({ existingEmails: ["existing@example.test"] });

  const existing = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "existing@example.test", role: "team_member" },
  });
  assert.equal(existing.error?.status, 409);
  assert.match(existing.error.message, /already exists/);
  assert.equal(harness.InvitationModel.rows.length, 0);

  const first = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "member@example.test", role: "team_member" },
  });
  assert.equal(first.status, 201);

  const duplicate = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "member@example.test", role: "admin" },
  });
  assert.equal(duplicate.error?.status, 409);
  assert.match(duplicate.error.message, /active invitation already exists/);
  assert.equal(harness.InvitationModel.rows.length, 1);
});

test("expired, revoked, and used invitations are rejected and cannot be claimed", async () => {
  const harness = createHandlerHarness();
  const created = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "member@example.test", role: "team_member" },
  });
  const token = created.body.data.invitationToken;
  const rowId = created.body.data.id;
  const start = harness.state.clock;

  // Expired
  const afterExpiry = new Date(start.getTime() + INVITATION_TTL_MS + 1);
  await assert.rejects(
    validateInvitation({
      InvitationModel: harness.InvitationModel,
      token,
      email: "member@example.test",
      now: afterExpiry,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );
  await assert.rejects(
    claimInvitation({
      InvitationModel: harness.InvitationModel,
      token,
      email: "member@example.test",
      now: afterExpiry,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );

  // Revoked
  const revoked = await invoke(harness.handlers.revokeInvitation, {
    ...ownerRequest(),
    params: { id: rowId },
  });
  assert.equal(revoked.status, 200);
  assert.equal(revoked.body.data.status, "revoked");
  assert.equal(invitationStatus(harness.InvitationModel.rows[0], start), "revoked");
  await assert.rejects(
    validateInvitation({
      InvitationModel: harness.InvitationModel,
      token,
      email: "member@example.test",
      now: start,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );
  await assert.rejects(
    claimInvitation({
      InvitationModel: harness.InvitationModel,
      token,
      email: "member@example.test",
      now: start,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );

  // Used (fresh invitation is claimed and finalized exactly once)
  const second = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "used@example.test", role: "admin" },
  });
  const usedToken = second.body.data.invitationToken;
  const claim = await claimInvitation({
    InvitationModel: harness.InvitationModel,
    token: usedToken,
    email: "used@example.test",
    now: start,
  });
  await finalizeInvitationClaim({
    InvitationModel: harness.InvitationModel,
    invitationId: claim.claimed._id,
    claimId: claim.claimId,
    acceptedBy: MEMBER_ID,
    now: start,
  });
  await assert.rejects(
    validateInvitation({
      InvitationModel: harness.InvitationModel,
      token: usedToken,
      email: "used@example.test",
      now: start,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );
  await assert.rejects(
    claimInvitation({
      InvitationModel: harness.InvitationModel,
      token: usedToken,
      email: "used@example.test",
      now: start,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );

  const resentUsed = await invoke(harness.handlers.resendInvitation, {
    ...ownerRequest(),
    params: { id: second.body.data.id },
  });
  assert.equal(resentUsed.error?.status, 409);
  assert.match(resentUsed.error.message, /Used invitations cannot be resent/);

  const revokeUsed = await invoke(harness.handlers.revokeInvitation, {
    ...ownerRequest(),
    params: { id: second.body.data.id },
  });
  assert.equal(revokeUsed.error?.status, 409);
});

test("resend rotates the token, refreshes expiry, and invalidates the previous link", async () => {
  const harness = createHandlerHarness();
  const created = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "member@example.test", role: "team_member", permissions: ["enquiries:read"] },
  });
  const oldToken = created.body.data.invitationToken;
  const rowId = created.body.data.id;

  // Resending an active invitation rotates its token immediately.
  harness.state.clock = new Date(harness.state.clock.getTime() + 60 * 60 * 1000);
  const resentActive = await invoke(harness.handlers.resendInvitation, {
    ...ownerRequest(),
    params: { id: rowId },
  });
  assert.equal(resentActive.status, 200);
  const rotatedToken = resentActive.body.data.invitationToken;
  assert.notEqual(rotatedToken, oldToken);
  assert.match(rotatedToken, /^[a-f0-9]{64}$/);
  assert.equal(resentActive.body.data.email, "member@example.test");
  assert.equal(resentActive.body.data.role, "team_member");
  assert.equal(resentActive.body.data.emailSent, true);
  assert.equal(harness.sentEmails.at(-1).token, rotatedToken);
  assert.equal(
    new Date(resentActive.body.data.expiresAt).getTime() - harness.state.clock.getTime(),
    INVITATION_TTL_MS,
  );

  await assert.rejects(
    validateInvitation({
      InvitationModel: harness.InvitationModel,
      token: oldToken,
      email: "member@example.test",
      now: harness.state.clock,
    }),
    (error) => error instanceof ApiError && error.status === 403,
  );
  const validRotated = await validateInvitation({
    InvitationModel: harness.InvitationModel,
    token: rotatedToken,
    email: "member@example.test",
    now: harness.state.clock,
  });
  assert.equal(validRotated.email, "member@example.test");

  // An expired-but-unused invitation can be resent; a revoked one cannot.
  harness.state.clock = new Date(harness.state.clock.getTime() + INVITATION_TTL_MS + 1);
  const resentExpired = await invoke(harness.handlers.resendInvitation, {
    ...ownerRequest(),
    params: { id: rowId },
  });
  assert.equal(resentExpired.status, 200);
  assert.notEqual(resentExpired.body.data.invitationToken, rotatedToken);
  assert.equal(resentExpired.body.data.status, "active");

  await invoke(harness.handlers.revokeInvitation, {
    ...ownerRequest(),
    params: { id: rowId },
  });
  const resentRevoked = await invoke(harness.handlers.resendInvitation, {
    ...ownerRequest(),
    params: { id: rowId },
  });
  assert.equal(resentRevoked.error?.status, 409);
  assert.match(resentRevoked.error.message, /Revoked invitations cannot be resent/);
});

test("non-owner handlers refuse invitation creation and resending even if called directly", async () => {
  const harness = createHandlerHarness();
  const created = await invoke(harness.handlers.createInvitation, {
    ...ownerRequest(),
    body: { email: "member@example.test", role: "team_member" },
  });
  const rowId = created.body.data.id;

  for (const role of ["admin", "team_member"]) {
    const request = {
      admin: { _id: MEMBER_ID, role, status: "active", permissions: ["accounts:manage"] },
      body: { email: `blocked-${role}@example.test`, role: "superadmin" },
      params: { id: rowId },
    };
    const createResult = await invoke(harness.handlers.createInvitation, request);
    assert.equal(createResult.error?.status, 403);
    const resendResult = await invoke(harness.handlers.resendInvitation, request);
    assert.equal(resendResult.error?.status, 403);
  }

  assert.equal(harness.InvitationModel.rows.length, 1);
});

async function withAuthAccount(account, run) {
  const originalFindById = Object.getOwnPropertyDescriptor(Admin, "findById");
  Admin.findById = () => ({
    select: async () => account,
  });
  try {
    return await run();
  } finally {
    if (originalFindById) {
      Object.defineProperty(Admin, "findById", originalFindById);
    } else {
      delete Admin.findById;
    }
  }
}

function sessionToken(account) {
  return jwt.sign(
    {
      id: account._id,
      role: account.role,
      sessionVersion: account.sessionVersion || 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
}

test("HTTP invitation management rejects anonymous, admin, and team-member callers", async () => {
  const anonymous = await fetch(`${baseUrl}/api/admin/invitations`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "member@example.test", role: "team_member" }),
  });
  assert.equal(anonymous.status, 401);

  for (const account of [
    {
      _id: "507f1f77bcf86cd799439021",
      email: "admin@example.test",
      role: "admin",
      status: "active",
      permissions: [],
      sessionVersion: 0,
    },
    {
      _id: "507f1f77bcf86cd799439022",
      email: "member@example.test",
      role: "team_member",
      status: "active",
      // Even a tampered permission list cannot grant accountsManage to a team member.
      permissions: ["accounts:manage"],
      sessionVersion: 0,
    },
  ]) {
    const token = sessionToken(account);
    const result = await withAuthAccount(account, async () => {
      const createResponse = await fetch(`${baseUrl}/api/admin/invitations`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: "invitee@example.test", role: "team_member" }),
      });
      const resendResponse = await fetch(
        `${baseUrl}/api/admin/invitations/${OWNER_ID}/resend`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${token}` },
        },
      );
      return {
        createStatus: createResponse.status,
        createBody: await createResponse.json(),
        resendStatus: resendResponse.status,
        resendBody: await resendResponse.json(),
      };
    });
    assert.equal(result.createStatus, 403);
    assert.equal(result.resendStatus, 403);
    assert.equal(result.createBody.success, false);
    assert.equal(result.resendBody.success, false);
  }
});

async function withInvitationFindOne(rows, run) {
  const originalFindOne = Object.getOwnPropertyDescriptor(AdminInvitation, "findOne");
  AdminInvitation.findOne = async (filter) =>
    clone(rows.find((row) => matchesFilter(row, filter)));
  try {
    return await run();
  } finally {
    if (originalFindOne) {
      Object.defineProperty(AdminInvitation, "findOne", originalFindOne);
    } else {
      delete AdminInvitation.findOne;
    }
  }
}

test("public invitation validation endpoint accepts a valid token and rejects expired, revoked, used, and invalid tokens", async () => {
  const now = new Date();
  const token = "a".repeat(64);
  const baseRow = {
    _id: "507f1f77bcf86cd799439031",
    email: "invitee@example.test",
    role: "team_member",
    permissions: ["enquiries:read", "accounts:manage"],
    tokenHash: hashInvitationToken(token),
    expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
    usedAt: null,
    revokedAt: null,
  };

  const valid = await withInvitationFindOne([baseRow], async () => {
    const response = await fetch(`${baseUrl}/api/admin/auth/invitation/validate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    return { status: response.status, body: await response.json() };
  });
  assert.equal(valid.status, 200);
  assert.equal(valid.body.data.email, "invitee@example.test");
  assert.equal(valid.body.data.role, "team_member");
  assert.deepEqual(valid.body.data.permissions, ["enquiries:read"]);

  for (const row of [
    { ...baseRow, expiresAt: new Date(now.getTime() - 1) },
    { ...baseRow, revokedAt: now },
    { ...baseRow, usedAt: now },
  ]) {
    const rejected = await withInvitationFindOne([row], async () => {
      const response = await fetch(`${baseUrl}/api/admin/auth/invitation/validate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      return { status: response.status, body: await response.json() };
    });
    assert.equal(rejected.status, 403);
    assert.match(rejected.body.message, /invalid, expired, or already used/);
  }

  const invalid = await fetch(`${baseUrl}/api/admin/auth/invitation/validate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token: "short" }),
  });
  assert.equal(invalid.status, 400);
});

test("createInvitationRecord rejects an existing active invitation and supports explicit tokens", async () => {
  const harness = createHandlerHarness();
  const token = "b".repeat(64);
  const created = await createInvitationRecord({
    InvitationModel: harness.InvitationModel,
    AdminModel: harness.AdminModel,
    email: "member@example.test",
    role: "team_member",
    permissions: ["enquiries:read"],
    invitedBy: OWNER_ID,
    token,
    now: harness.state.clock,
  });
  assert.equal(created.token, token);
  assert.equal(created.invitation.tokenHash, hashInvitationToken(token));
  await assert.rejects(
    createInvitationRecord({
      InvitationModel: harness.InvitationModel,
      AdminModel: harness.AdminModel,
      email: "member@example.test",
      role: "admin",
      invitedBy: OWNER_ID,
      now: harness.state.clock,
    }),
    (error) => error instanceof ApiError && error.status === 409,
  );
});
