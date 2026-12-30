import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

import app from "../app.js";
import Admin from "../models/Admin.js";

process.env.JWT_SECRET ||= "test-only-secret-long-enough-for-hmac";
const password = "NexCraftSafePassword2026";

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

async function withAdminAccount(account, run) {
  const originalFindOne = Object.getOwnPropertyDescriptor(Admin, "findOne");
  Admin.findOne = () => ({
    select: async () => account,
  });
  try {
    return await run();
  } finally {
    if (originalFindOne) {
      Object.defineProperty(Admin, "findOne", originalFindOne);
    } else {
      delete Admin.findOne;
    }
  }
}

function fakeAccount(overrides = {}) {
  return {
    _id: "507f1f77bcf86cd799439011",
    name: "Owner Account",
    email: "owner@example.test",
    role: "superadmin",
    permissions: [],
    status: "active",
    sessionVersion: 3,
    failedLoginAttempts: 0,
    loginLockedUntil: null,
    comparePassword: async (candidate) => candidate === password,
    ...overrides,
  };
}

async function login(email) {
  const response = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `${email}-ip` },
    body: JSON.stringify({ email, password }),
  });
  return { response, body: await response.json() };
}

test("approved owner signs in with email and password without invitation or SMS enrollment", async () => {
  const account = fakeAccount();
  const { response, body } = await withAdminAccount(account, () => login(account.email));

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.message, "Login successful");
  assert.equal(body.data.admin.id, account._id);
  assert.equal(body.data.admin.email, account.email);
  assert.equal(body.data.admin.role, "superadmin");
  assert.equal(body.data.admin.status, "active");
  assert.deepEqual(body.data.admin.permissions, []);
  assert.equal("enrollmentRequired" in body.data, false);
  assert.equal("mfaRequired" in body.data, false);

  const decoded = jwt.verify(body.data.token, process.env.JWT_SECRET);
  assert.equal(decoded.id, account._id);
  assert.equal(decoded.role, "superadmin");
  assert.equal(decoded.sessionVersion, 3);
  assert.equal(decoded.purpose, undefined);
});

test("pending team member is rejected at login without receiving a session", async () => {
  const account = fakeAccount({
    email: "pending-member@example.test",
    name: "Pending Member",
    role: "team_member",
    permissions: ["enquiries:read"],
    status: "pending",
  });
  const { response, body } = await withAdminAccount(account, () => login(account.email));

  assert.equal(response.status, 403);
  assert.equal(body.success, false);
  assert.equal(body.code, "ACCOUNT_PENDING");
  assert.match(body.message, /awaiting owner approval/);
  assert.equal("token" in body, false);
});
