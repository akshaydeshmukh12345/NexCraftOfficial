import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import bcryptjs from "bcryptjs";

import ApiError from "../utils/ApiError.js";
import { ADMIN_BOOTSTRAP_LOCK_ID } from "../models/AdminBootstrapLock.js";
import {
  bootstrapFirstOwner,
  firstOwnerExists,
  validateBootstrapOwnerInput,
} from "../services/owner-bootstrap.service.js";

const ownerPassword = "NexCraftOwnerPass2026";

function createFakeStores({ initialAdmins = [], failNextCreate = false } = {}) {
  const admins = [...initialAdmins];
  const locks = new Map();
  let adminCreateCalls = 0;
  let lockCreateCalls = 0;
  let lockDeleteCalls = 0;
  let shouldFailCreate = failNextCreate;

  const AdminModel = {
    async exists(query) {
      return (
        admins.find((admin) =>
          Object.entries(query).every(([key, value]) => admin[key] === value),
        ) || null
      );
    },
    async create(input) {
      adminCreateCalls += 1;
      if (shouldFailCreate) {
        shouldFailCreate = false;
        const error = new Error("simulated write failure");
        error.code = 500;
        throw error;
      }
      if (admins.some((admin) => admin.email === input.email)) {
        const error = new Error("duplicate email");
        error.code = 11000;
        throw error;
      }
      const created = {
        _id: `admin-${adminCreateCalls}`,
        permissions: [],
        sessionVersion: 0,
        ...input,
      };
      admins.push(created);
      return created;
    },
  };

  const LockModel = {
    async create(input) {
      lockCreateCalls += 1;
      if (locks.has(input._id)) {
        const error = new Error("duplicate bootstrap lock");
        error.code = 11000;
        throw error;
      }
      const lock = { ...input };
      locks.set(input._id, lock);
      return lock;
    },
    async deleteOne(filter) {
      lockDeleteCalls += 1;
      const deleted = locks.delete(filter._id) ? 1 : 0;
      return { deletedCount: deleted };
    },
  };

  return {
    admins,
    locks,
    AdminModel,
    LockModel,
    stats: () => ({ adminCreateCalls, lockCreateCalls, lockDeleteCalls }),
  };
}

test("bootstrap input validation rejects invalid name, email and weak passwords", () => {
  assert.throws(
    () => validateBootstrapOwnerInput({ name: " ", email: "owner@example.test", password: ownerPassword }),
    (error) => error instanceof ApiError && /full name/i.test(error.message),
  );
  assert.throws(
    () => validateBootstrapOwnerInput({ name: "Owner", email: "not-an-email", password: ownerPassword }),
    (error) => error instanceof ApiError && /valid owner email/i.test(error.message),
  );
  for (const password of [
    "short1A",
    "alllowercase123",
    "ALLUPPERCASE123",
    "NoNumbersHereAtAll",
    "a".repeat(129) + "A1",
  ]) {
    assert.throws(
      () => validateBootstrapOwnerInput({ name: "Owner", email: "owner@example.test", password }),
      (error) => error instanceof ApiError && /12-128 characters/.test(error.message),
    );
  }
});

test("bootstrap creates one active superadmin with a hashed password and leaves a one-time lock", async () => {
  const stores = createFakeStores();
  const now = new Date("2026-12-18T10:00:00Z");

  assert.equal(await firstOwnerExists(stores.AdminModel), false);

  const owner = await bootstrapFirstOwner({
    AdminModel: stores.AdminModel,
    LockModel: stores.LockModel,
    name: "  First Owner  ",
    email: "  Owner@Example.Test ",
    password: ownerPassword,
    now,
  });

  assert.equal(owner.email, "owner@example.test");
  assert.equal(owner.name, "First Owner");
  assert.equal(owner.role, "superadmin");
  assert.equal(owner.status, "active");
  assert.equal("password" in owner, false);
  assert.equal(stores.admins.length, 1);

  const stored = stores.admins[0];
  assert.equal(stored.role, "superadmin");
  assert.equal(stored.status, "active");
  assert.equal(stored.email, "owner@example.test");
  assert.notEqual(stored.password, ownerPassword);
  assert.match(stored.password, /^\$2[aby]\$/);
  assert.equal(await bcryptjs.compare(ownerPassword, stored.password), true);
  assert.equal("authPhone" in stored, false);

  assert.equal(stores.locks.has(ADMIN_BOOTSTRAP_LOCK_ID), true);
  assert.equal(stores.locks.get(ADMIN_BOOTSTRAP_LOCK_ID).claimedAt.getTime(), now.getTime());
  assert.equal(await firstOwnerExists(stores.AdminModel), true);

  // Repeat execution is blocked by both the existing Owner check and the lock.
  await assert.rejects(
    bootstrapFirstOwner({
      AdminModel: stores.AdminModel,
      LockModel: stores.LockModel,
      name: "Second Owner",
      email: "second@example.test",
      password: ownerPassword,
    }),
    (error) => error instanceof ApiError && error.status === 409 && /already been used/.test(error.message),
  );
  assert.equal(stores.admins.length, 1);
  assert.equal(stores.stats().adminCreateCalls, 1);
});

test("an existing Owner blocks bootstrap before any lock or account write", async () => {
  const stores = createFakeStores({
    initialAdmins: [
      {
        _id: "existing-owner",
        name: "Existing Owner",
        email: "existing@example.test",
        role: "superadmin",
        status: "active",
      },
    ],
  });

  await assert.rejects(
    bootstrapFirstOwner({
      AdminModel: stores.AdminModel,
      LockModel: stores.LockModel,
      name: "Another Owner",
      email: "another@example.test",
      password: ownerPassword,
    }),
    (error) => error instanceof ApiError && error.status === 409 && /already been used/.test(error.message),
  );

  assert.equal(stores.admins.length, 1);
  assert.equal(stores.locks.size, 0);
  assert.deepEqual(stores.stats(), { adminCreateCalls: 0, lockCreateCalls: 0, lockDeleteCalls: 0 });
});

test("bootstrap refuses an email already used by another admin before taking the lock", async () => {
  const stores = createFakeStores({
    initialAdmins: [
      {
        _id: "existing-admin",
        name: "Existing Admin",
        email: "taken@example.test",
        role: "admin",
        status: "active",
      },
    ],
  });

  await assert.rejects(
    bootstrapFirstOwner({
      AdminModel: stores.AdminModel,
      LockModel: stores.LockModel,
      name: "Owner",
      email: "taken@example.test",
      password: ownerPassword,
    }),
    (error) => error instanceof ApiError && error.status === 409 && /already exists/.test(error.message),
  );

  assert.equal(stores.admins.length, 1);
  assert.equal(stores.locks.size, 0);
  assert.equal(stores.stats().lockCreateCalls, 0);
});

test("a failed bootstrap releases its lock so an operator can retry safely", async () => {
  const stores = createFakeStores({ failNextCreate: true });

  await assert.rejects(
    bootstrapFirstOwner({
      AdminModel: stores.AdminModel,
      LockModel: stores.LockModel,
      name: "First Owner",
      email: "owner@example.test",
      password: ownerPassword,
    }),
    /simulated write failure/,
  );

  assert.equal(stores.admins.length, 0);
  assert.equal(stores.locks.size, 0);
  assert.equal(stores.stats().lockDeleteCalls, 1);

  const owner = await bootstrapFirstOwner({
    AdminModel: stores.AdminModel,
    LockModel: stores.LockModel,
    name: "First Owner",
    email: "owner@example.test",
    password: ownerPassword,
  });
  assert.equal(owner.role, "superadmin");
  assert.equal(stores.admins.length, 1);
  assert.equal(stores.locks.size, 1);
});

test("bootstrap CLI is interactive-only and does not read passwords from args or env", async () => {
  const source = await readFile(new URL("../scripts/create-admin.js", import.meta.url), "utf8");

  assert.match(source, /askHidden\("Owner password \(hidden\): "\)/);
  assert.match(source, /isTTY/);
  assert.match(source, /firstOwnerExists/);
  assert.match(source, /bootstrapFirstOwner/);
  assert.doesNotMatch(source, /process\.argv/);
  assert.doesNotMatch(source, /ADMIN_PASSWORD/);
  assert.doesNotMatch(source, /process\.env\.(ADMIN_EMAIL|ADMIN_NAME)/);
});
