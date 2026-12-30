import bcryptjs from "bcryptjs";

import ApiError from "../utils/ApiError.js";
import { ADMIN_BOOTSTRAP_LOCK_ID } from "../models/AdminBootstrapLock.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BOOTSTRAP_LOCK_TAKEN = "First-owner bootstrap has already been used. Sign in with the existing Owner account.";

export function validateBootstrapOwnerInput({ name, email, password } = {}) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length > 100) {
    throw ApiError.badRequest("Owner full name is required and must be at most 100 characters");
  }

  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    throw ApiError.badRequest("Enter a valid owner email address");
  }

  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    throw ApiError.badRequest(
      "Owner password must be 12-128 characters and include lowercase, uppercase, and numeric characters",
    );
  }

  return { name: cleanName, email: cleanEmail, password };
}

export async function firstOwnerExists(AdminModel) {
  return Boolean(await AdminModel.exists({ role: "superadmin" }));
}

export async function bootstrapFirstOwner({
  AdminModel,
  LockModel,
  name,
  email,
  password,
  now = new Date(),
}) {
  const input = validateBootstrapOwnerInput({ name, email, password });

  // Fast fail before claiming the lock when an Owner already exists.
  if (await firstOwnerExists(AdminModel)) {
    throw ApiError.conflict(BOOTSTRAP_LOCK_TAKEN);
  }
  if (await AdminModel.exists({ email: input.email })) {
    throw ApiError.conflict("An admin account with this email already exists");
  }

  try {
    await LockModel.create({
      _id: ADMIN_BOOTSTRAP_LOCK_ID,
      claimedAt: now,
      status: "completed",
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict(BOOTSTRAP_LOCK_TAKEN);
    }
    throw error;
  }

  try {
    // Re-check after taking the exclusive lock to close the race between two
    // concurrent bootstrap invocations.
    if (await firstOwnerExists(AdminModel)) {
      throw ApiError.conflict(BOOTSTRAP_LOCK_TAKEN);
    }
    if (await AdminModel.exists({ email: input.email })) {
      throw ApiError.conflict("An admin account with this email already exists");
    }

    const passwordHash = await bcryptjs.hash(input.password, 10);
    const created = await AdminModel.create({
      name: input.name,
      email: input.email,
      password: passwordHash,
      role: "superadmin",
      status: "active",
    });

    return {
      id: String(created._id),
      name: created.name,
      email: created.email,
      role: created.role,
      status: created.status,
    };
  } catch (error) {
    // Release the lock only when this failed attempt did not leave an Owner
    // behind, so a legitimate operator retry is possible. Once an Owner
    // exists, the lock stays in place to block repeat bootstrap execution.
    const ownerExistsNow = await firstOwnerExists(AdminModel).catch(() => false);
    if (!ownerExistsNow) {
      await LockModel.deleteOne({ _id: ADMIN_BOOTSTRAP_LOCK_ID }).catch(() => {});
    }
    if (error?.code === 11000) {
      throw ApiError.conflict("An admin account with this email already exists");
    }
    throw error;
  }
}
