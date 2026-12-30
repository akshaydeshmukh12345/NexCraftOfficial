import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import app from "../app.js";
import Admin from "../models/Admin.js";
import AdminInvitation from "../models/AdminInvitation.js";
import SignupOtp from "../models/SignupOtp.js";
import { sendSignupOtp } from "../services/signup.service.js";
import { createInvitationRecord } from "../services/admin-invitation.service.js";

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

function clone(value) {
  return value ? structuredClone(value) : value;
}

function overrideStatics(model, replacements) {
  const originals = {};
  for (const key of Object.keys(replacements)) {
    originals[key] = Object.getOwnPropertyDescriptor(model, key);
    model[key] = replacements[key];
  }
  return () => {
    for (const key of Object.keys(replacements)) {
      if (originals[key]) {
        Object.defineProperty(model, key, originals[key]);
      } else {
        delete model[key];
      }
    }
  };
}

class FakeOtpModel {
  record = null;

  findOne(query) {
    return {
      select: async () => {
        const record = this.record;
        const matches = record && record.email === query.email &&
          (!query.expiresAt || record.expiresAt > query.expiresAt.$gt) &&
          (!Object.prototype.hasOwnProperty.call(query, "usedAt") || record.usedAt === null) &&
          (!query.attempts || record.attempts < query.attempts.$lt) &&
          (!query.claimId || record.claimId === undefined);
        return matches ? clone(record) : null;
      },
    };
  }

  async create(data) {
    if (this.record) {
      const error = new Error("duplicate");
      error.code = 11000;
      throw error;
    }
    this.record = { _id: "otp-record", usedAt: null, attempts: 0, ...clone(data) };
    return clone(this.record);
  }

  async findOneAndUpdate(filter, update) {
    const record = this.record;
    if (!record || filter._id !== record._id) return null;
    if (filter.claimId?.$exists === false && record.claimId !== undefined) return null;
    if (filter.claimId && typeof filter.claimId === "string" && record.claimId !== filter.claimId) return null;
    if (filter.otpHash && record.otpHash !== filter.otpHash) return null;
    if (filter.expiresAt && !(record.expiresAt > filter.expiresAt.$gt)) return null;
    if (filter.usedAt === null && record.usedAt !== null) return null;
    if (filter.attempts && record.attempts >= filter.attempts.$lt) return null;
    Object.assign(record, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete record[key];
    return clone(record);
  }

  async updateOne(filter, update) {
    if (!this.record || filter._id !== this.record._id) return { matchedCount: 0 };
    if (update.$inc) {
      for (const [key, value] of Object.entries(update.$inc)) this.record[key] += value;
    }
    Object.assign(this.record, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete this.record[key];
    return { matchedCount: 1 };
  }
}

class FakeInvitationModel {
  rows = [];
  counter = 0;

  matches(row, filter) {
    return Object.entries(filter).every(([key, expected]) => {
      const actual = row[key];
      if (expected && typeof expected === "object" && !(expected instanceof Date)) {
        if ("$gt" in expected) return actual instanceof Date && actual > expected.$gt;
        if ("$exists" in expected) return (actual !== undefined) === expected.$exists;
        return false;
      }
      if (expected === null) return actual === null || actual === undefined;
      return actual === expected;
    });
  }

  async create(input) {
    const rows = Array.isArray(input) ? input : [input];
    return rows.map((data) => {
      this.counter += 1;
      const row = {
        _id: `inv-${this.counter}`,
        createdAt: new Date(),
        usedAt: null,
        acceptedBy: null,
        revokedAt: null,
        revokedBy: null,
        ...data,
      };
      this.rows.push(row);
      return row;
    });
  }

  async findOne(filter) {
    return clone(this.rows.find((row) => this.matches(row, filter)));
  }

  async findOneAndUpdate(filter, update) {
    const row = this.rows.find((entry) => this.matches(entry, filter));
    if (!row) return null;
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return clone(row);
  }

  async updateOne(filter, update) {
    const row = this.rows.find((entry) => this.matches(entry, filter));
    if (!row) return { matchedCount: 0 };
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return { matchedCount: 1 };
  }
}

async function registerWithoutPhoneFields() {
  const invitationModel = new FakeInvitationModel();
  const otpModel = new FakeOtpModel();
  const createdAccounts = [];
  const email = "invitee@example.test";
  const now = new Date();

  const restoreAdmin = overrideStatics(Admin, {
    exists: async () => createdAccounts[0] || null,
    create: async (records) => {
      const created = { _id: "new-member", ...records[0] };
      createdAccounts.push(created);
      return [created];
    },
  });
  const restoreInvitation = overrideStatics(AdminInvitation, {
    findOne: (filter) => invitationModel.findOne(filter),
    findOneAndUpdate: (filter, update) => invitationModel.findOneAndUpdate(filter, update),
    updateOne: (filter, update) => invitationModel.updateOne(filter, update),
  });
  const restoreOtp = overrideStatics(SignupOtp, {
    findOne: (query) => otpModel.findOne(query),
    findOneAndUpdate: (filter, update) => otpModel.findOneAndUpdate(filter, update),
    updateOne: (filter, update) => otpModel.updateOne(filter, update),
    create: (data) => otpModel.create(data),
  });

  try {
    const { token } = await createInvitationRecord({
      InvitationModel: invitationModel,
      AdminModel: { exists: async () => null },
      email,
      role: "team_member",
      permissions: ["enquiries:read", "accounts:manage"],
      invitedBy: "owner-1",
      now,
    });

    let otp;
    await sendSignupOtp({
      OtpModel: SignupOtp,
      email,
      sendEmail: async (message) => {
        otp = message.otp;
        return { sent: true };
      },
    });

    const response = await fetch(`${baseUrl}/api/admin/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Invited Member",
        email,
        password,
        otp,
        invitationToken: token,
      }),
    });
    const body = await response.json();

    return { response, body, createdAccounts, invitationModel, otpModel, email, token };
  } finally {
    restoreOtp();
    restoreInvitation();
    restoreAdmin();
  }
}

test("invitation signup completes with email OTP only and creates a pending account", async () => {
  const result = await registerWithoutPhoneFields();

  assert.equal(result.response.status, 201);
  assert.equal(result.body.success, true);
  assert.equal(result.body.data.email, result.email);
  assert.equal(result.body.data.role, "team_member");
  assert.equal(result.body.data.status, "pending");
  assert.equal(result.createdAccounts.length, 1);

  const created = result.createdAccounts[0];
  assert.equal(created.status, "pending");
  assert.equal(created.role, "team_member");
  assert.deepEqual(created.permissions, ["enquiries:read"]);
  assert.equal("authPhone" in created, false);
  assert.equal("authPhoneVerifiedAt" in created, false);

  assert.ok(result.invitationModel.rows[0].usedAt);
  assert.ok(result.otpModel.record.usedAt);
  assert.equal(result.otpModel.record.otpHash, undefined);
});

test("a used invitation cannot register a second account even with a fresh email OTP", async () => {
  const invitationModel = new FakeInvitationModel();
  const otpModel = new FakeOtpModel();
  let createCalls = 0;
  const email = "single-use@example.test";
  const token = "d".repeat(64);

  const restoreAdmin = overrideStatics(Admin, {
    exists: async () => null,
    create: async (records) => {
      createCalls += 1;
      return [{ _id: "new-member", ...records[0] }];
    },
  });
  const restoreInvitation = overrideStatics(AdminInvitation, {
    findOne: (filter) => invitationModel.findOne(filter),
    findOneAndUpdate: (filter, update) => invitationModel.findOneAndUpdate(filter, update),
    updateOne: (filter, update) => invitationModel.updateOne(filter, update),
  });
  const restoreOtp = overrideStatics(SignupOtp, {
    findOne: (query) => otpModel.findOne(query),
    findOneAndUpdate: (filter, update) => otpModel.findOneAndUpdate(filter, update),
    updateOne: (filter, update) => otpModel.updateOne(filter, update),
    create: (data) => otpModel.create(data),
  });

  try {
    await createInvitationRecord({
      InvitationModel: invitationModel,
      AdminModel: { exists: async () => null },
      email,
      role: "team_member",
      permissions: ["enquiries:read"],
      invitedBy: "owner-1",
      token,
    });

    let firstOtp;
    await sendSignupOtp({
      OtpModel: SignupOtp,
      email,
      sendEmail: async (message) => {
        firstOtp = message.otp;
        return { sent: true };
      },
    });

    const first = await fetch(`${baseUrl}/api/admin/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Invited Member",
        email,
        password,
        otp: firstOtp,
        invitationToken: token,
      }),
    });
    assert.equal(first.status, 201);

    otpModel.record = null;
    let secondOtp;
    await sendSignupOtp({
      OtpModel: SignupOtp,
      email,
      sendEmail: async (message) => {
        secondOtp = message.otp;
        return { sent: true };
      },
    });

    const second = await fetch(`${baseUrl}/api/admin/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Invited Member Again",
        email,
        password,
        otp: secondOtp,
        invitationToken: token,
      }),
    });
    assert.equal(second.status, 403);
    assert.match((await second.json()).message, /Invitation is invalid, expired, or already used/);
    assert.equal(createCalls, 1);
  } finally {
    restoreOtp();
    restoreInvitation();
    restoreAdmin();
  }
});
