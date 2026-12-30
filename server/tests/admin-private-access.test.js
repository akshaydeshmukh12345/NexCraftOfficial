import assert from "node:assert/strict";
import { test } from "node:test";

process.env.JWT_SECRET ||= "test-only-secret-long-enough-for-hmac";

import {
  INVITATION_TOKEN_PATTERN,
  claimInvitation,
  createInvitationRecord,
  finalizeInvitationClaim,
  generateInvitationToken,
  hashInvitationToken,
  invitationResponse,
  invitationStatus,
  releaseInvitationClaim,
  revokeInvitationRecord,
  validateInvitation,
} from "../services/admin-invitation.service.js";
import {
  LOGIN_LOCK_MS,
  MAX_FAILED_LOGIN_ATTEMPTS,
  clearFailedLogins,
  isLoginLocked,
  loginLockRetryAfterSeconds,
  registerFailedLogin,
} from "../services/admin-login-guard.js";

class FakeInvitationModel {
  constructor() {
    this.rows = [];
    this.counter = 0;
  }

  clone(row) {
    return row ? { ...row } : row;
  }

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
    const created = rows.map((data) => {
      if (this.rows.some((row) => row.tokenHash === data.tokenHash)) {
        const error = new Error("duplicate");
        error.code = 11000;
        throw error;
      }
      this.counter += 1;
      const row = {
        _id: `inv-${this.counter}`,
        createdAt: new Date("2026-12-18T00:00:00Z"),
        usedAt: null,
        acceptedBy: null,
        revokedAt: null,
        revokedBy: null,
        claimId: undefined,
        ...data,
      };
      this.rows.push(row);
      return row;
    });
    return Array.isArray(input) ? created : created[0];
  }

  async findOne(filter) {
    return this.clone(this.rows.find((row) => this.matches(row, filter)));
  }

  async findById(id) {
    return this.clone(this.rows.find((row) => row._id === id));
  }

  async findOneAndUpdate(filter, update) {
    const row = this.rows.find((entry) => this.matches(entry, filter));
    if (!row) return null;
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return this.clone(row);
  }

  async updateOne(filter, update) {
    const row = this.rows.find((entry) => this.matches(entry, filter));
    if (!row) return { matchedCount: 0 };
    Object.assign(row, update.$set || {});
    for (const key of Object.keys(update.$unset || {})) delete row[key];
    return { matchedCount: 1 };
  }
}

const AdminModel = { async exists() { return null; } };
const now = new Date("2026-12-18T10:00:00Z");

test("invitation tokens are random, stored only as HMAC hashes, and validate email and expiry", async () => {
  const InvitationModel = new FakeInvitationModel();
  const token = generateInvitationToken();
  assert.match(token, INVITATION_TOKEN_PATTERN);
  assert.notEqual(hashInvitationToken(token), token);

  const created = await createInvitationRecord({
    InvitationModel,
    AdminModel,
    email: "Invitee@Example.COM",
    role: "team_member",
    permissions: ["enquiries:read"],
    invitedBy: "owner-1",
    token,
    now,
  });
  assert.equal(created.invitation.email, "invitee@example.com");
  assert.notEqual(InvitationModel.rows[0].tokenHash, token);
  assert.equal(InvitationModel.rows[0].tokenHash, hashInvitationToken(token));
  assert.equal(
    created.expiresAt.getTime() - now.getTime(),
    24 * 60 * 60 * 1000,
  );
  assert.equal(invitationStatus(InvitationModel.rows[0], now), "active");

  const matched = await validateInvitation({
    InvitationModel,
    token,
    email: "invitee@example.com",
    now,
  });
  assert.equal(matched.role, "team_member");
  assert.deepEqual(invitationResponse(matched, now).permissions, ["enquiries:read"]);

  await assert.rejects(
    validateInvitation({ InvitationModel, token, email: "other@example.com", now }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    validateInvitation({ InvitationModel, token, now: new Date(created.expiresAt.getTime() + 1) }),
    (error) => error.status === 403,
  );
  assert.equal(invitationStatus(InvitationModel.rows[0], new Date(created.expiresAt.getTime() + 1)), "expired");
  await assert.rejects(
    validateInvitation({ InvitationModel, token: "not-a-token", now }),
    (error) => error.status === 400,
  );
  await assert.rejects(
    validateInvitation({ InvitationModel, token: "f".repeat(64), now }),
    (error) => error.status === 403,
  );
});

test("only one active invitation can exist per email and existing accounts cannot be invited", async () => {
  const InvitationModel = new FakeInvitationModel();
  await createInvitationRecord({
    InvitationModel,
    AdminModel,
    email: "person@example.com",
    role: "admin",
    invitedBy: "owner-1",
    now,
  });
  await assert.rejects(
    createInvitationRecord({
      InvitationModel,
      AdminModel,
      email: "person@example.com",
      role: "admin",
      invitedBy: "owner-1",
      now,
    }),
    (error) => error.status === 409,
  );
  await assert.rejects(
    createInvitationRecord({
      InvitationModel: new FakeInvitationModel(),
      AdminModel: { async exists() { return { _id: "existing" }; } },
      email: "existing@example.com",
      role: "admin",
      invitedBy: "owner-1",
      now,
    }),
    (error) => error.status === 409,
  );
});

test("invitations are single-use, claims are exclusive, and finalisation keeps the hashed token", async () => {
  const InvitationModel = new FakeInvitationModel();
  const { invitation, token } = await createInvitationRecord({
    InvitationModel,
    AdminModel,
    email: "person@example.com",
    role: "team_member",
    permissions: ["projects:read"],
    invitedBy: "owner-1",
    now,
  });

  const claimed = await claimInvitation({
    InvitationModel,
    token,
    email: "person@example.com",
    now,
  });
  assert.ok(claimed.claimId);
  await assert.rejects(
    claimInvitation({ InvitationModel, token, email: "person@example.com", now }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    validateInvitation({ InvitationModel, token, email: "person@example.com", now }),
    (error) => error.status === 403,
  );

  await releaseInvitationClaim({
    InvitationModel,
    invitationId: invitation._id,
    claimId: claimed.claimId,
  });
  const reclaimed = await claimInvitation({
    InvitationModel,
    token,
    email: "person@example.com",
    now,
  });
  assert.notEqual(reclaimed.claimId, claimed.claimId);

  await assert.rejects(
    finalizeInvitationClaim({
      InvitationModel,
      invitationId: invitation._id,
      claimId: claimed.claimId,
      acceptedBy: "admin-1",
      now,
    }),
    (error) => error.status === 503,
  );

  const finalized = await finalizeInvitationClaim({
    InvitationModel,
    invitationId: invitation._id,
    claimId: reclaimed.claimId,
    acceptedBy: "admin-1",
    now,
  });
  assert.ok(finalized.usedAt);
  assert.equal(finalized.acceptedBy, "admin-1");
  assert.equal(finalized.claimId, undefined);
  assert.equal(finalized.tokenHash, hashInvitationToken(token));
  await assert.rejects(
    validateInvitation({ InvitationModel, token, email: "person@example.com", now }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    claimInvitation({ InvitationModel, token, email: "person@example.com", now }),
    (error) => error.status === 403,
  );
});

test("revoked invitations cannot be validated, claimed or revoked twice", async () => {
  const InvitationModel = new FakeInvitationModel();
  const { invitation, token } = await createInvitationRecord({
    InvitationModel,
    AdminModel,
    email: "person@example.com",
    role: "admin",
    invitedBy: "owner-1",
    now,
  });
  const revoked = await revokeInvitationRecord({
    InvitationModel,
    invitationId: invitation._id,
    revokedBy: "owner-1",
    now,
  });
  assert.equal(revoked.revokedAt.getTime(), now.getTime());
  assert.equal(invitationStatus(revoked, now), "revoked");
  await assert.rejects(
    validateInvitation({ InvitationModel, token, now }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    claimInvitation({ InvitationModel, token, email: "person@example.com", now }),
    (error) => error.status === 403,
  );
  await assert.rejects(
    revokeInvitationRecord({
      InvitationModel,
      invitationId: invitation._id,
      revokedBy: "owner-1",
      now,
    }),
    (error) => error.status === 409,
  );
});

test("persistent login guard locks after five failed attempts and unlocks after the window", async () => {
  const updates = [];
  const AdminModel = {
    async updateOne(filter, update) {
      updates.push({ filter, update });
      return { matchedCount: 1 };
    },
  };

  for (let attempt = 1; attempt <= MAX_FAILED_LOGIN_ATTEMPTS; attempt += 1) {
    const result = await registerFailedLogin({
      AdminModel,
      accountId: "admin-1",
      currentAttempts: attempt - 1,
      now,
    });
    assert.equal(result.attempts, attempt);
    assert.equal(result.locked, attempt === MAX_FAILED_LOGIN_ATTEMPTS);
    if (attempt === MAX_FAILED_LOGIN_ATTEMPTS) {
      assert.equal(result.loginLockedUntil.getTime(), now.getTime() + LOGIN_LOCK_MS);
    }
  }
  const lockedAccount = {
    failedLoginAttempts: 5,
    loginLockedUntil: updates.at(-1).update.$set.loginLockedUntil,
  };
  assert.equal(isLoginLocked(lockedAccount, now), true);
  assert.equal(isLoginLocked(lockedAccount, new Date(lockedAccount.loginLockedUntil.getTime() + 1)), false);
  assert.equal(loginLockRetryAfterSeconds(lockedAccount, now), 900);

  await clearFailedLogins({ AdminModel, accountId: "admin-1" });
  assert.deepEqual(updates.at(-1), {
    filter: { _id: "admin-1" },
    update: { $set: { failedLoginAttempts: 0, loginLockedUntil: null } },
  });
});
