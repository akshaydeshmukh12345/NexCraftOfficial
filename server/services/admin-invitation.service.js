import { createHmac, randomBytes, randomUUID } from "node:crypto";

import ApiError from "../utils/ApiError.js";

export const INVITATION_TTL_MS = 24 * 60 * 60 * 1000;
export const INVITATION_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

function invitationSecret() {
  return process.env.INVITATION_HASH_SECRET || process.env.JWT_SECRET || "";
}

export function generateInvitationToken() {
  return randomBytes(32).toString("hex");
}

export function hashInvitationToken(token) {
  return createHmac("sha256", invitationSecret()).update(String(token)).digest("hex");
}

export function invitationStatus(record, now = new Date()) {
  if (!record) return "missing";
  if (record.usedAt) return "used";
  if (record.revokedAt) return "revoked";
  if (record.expiresAt && new Date(record.expiresAt).getTime() <= now.getTime()) {
    return "expired";
  }
  return "active";
}

function assertInvitationUsable(record, { email, now, token }) {
  const status = invitationStatus(record, now);
  const emailMatches =
    !email || (record?.email || "").toLowerCase() === String(email).toLowerCase();

  if (
    !record ||
    status !== "active" ||
    record.claimId ||
    !emailMatches ||
    !token ||
    !INVITATION_TOKEN_PATTERN.test(String(token))
  ) {
    throw ApiError.forbidden("Invitation is invalid, expired, or already used");
  }
}

export function invitationResponse(record, now = new Date()) {
  const source = record?.toObject ? record.toObject() : record;
  return {
    id: String(source._id || source.id),
    email: source.email,
    role: source.role,
    permissions: Array.isArray(source.permissions) ? source.permissions : [],
    status: invitationStatus(source, now),
    expiresAt: source.expiresAt,
    usedAt: source.usedAt || null,
    acceptedBy: source.acceptedBy || null,
    revokedAt: source.revokedAt || null,
    createdAt: source.createdAt,
  };
}

export async function createInvitationRecord({
  InvitationModel,
  AdminModel,
  email,
  role,
  permissions = [],
  invitedBy,
  token = generateInvitationToken(),
  now = new Date(),
  ttlMs = INVITATION_TTL_MS,
}) {
  const normalizedEmail = String(email).toLowerCase();

  if (AdminModel?.exists && (await AdminModel.exists({ email: normalizedEmail }))) {
    throw ApiError.conflict("An admin account with this email already exists");
  }

  const activeInvitation = await InvitationModel.findOne({
    email: normalizedEmail,
    usedAt: null,
    revokedAt: null,
    expiresAt: { $gt: now },
  });
  if (activeInvitation) {
    // Includes invitations currently being claimed by an in-progress signup.
    throw ApiError.conflict("An active invitation already exists for this email");
  }

  const expiresAt = new Date(now.getTime() + ttlMs);
  let record;
  try {
    [record] = await InvitationModel.create([
      {
        email: normalizedEmail,
        role,
        permissions,
        tokenHash: hashInvitationToken(token),
        expiresAt,
        createdBy: invitedBy,
      },
    ]);
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict("An active invitation already exists for this email");
    }
    throw error;
  }

  return { invitation: record, token, expiresAt };
}

export async function validateInvitation({
  InvitationModel,
  token,
  email,
  now = new Date(),
}) {
  if (typeof token !== "string" || !INVITATION_TOKEN_PATTERN.test(token.trim())) {
    throw ApiError.badRequest("A valid invitation token is required");
  }

  const cleanToken = token.trim();
  const record = await InvitationModel.findOne({ tokenHash: hashInvitationToken(cleanToken) });
  assertInvitationUsable(record, { email, now, token: cleanToken });
  return record;
}

export async function claimInvitation({
  InvitationModel,
  token,
  email,
  now = new Date(),
  claimId = randomUUID(),
}) {
  if (typeof token !== "string" || !INVITATION_TOKEN_PATTERN.test(token.trim())) {
    throw ApiError.badRequest("A valid invitation token is required");
  }

  const cleanToken = token.trim();
  const claimed = await InvitationModel.findOneAndUpdate(
    {
      tokenHash: hashInvitationToken(cleanToken),
      email: String(email).toLowerCase(),
      usedAt: null,
      revokedAt: null,
      expiresAt: { $gt: now },
      claimId: { $exists: false },
    },
    { $set: { claimId } },
    { new: true },
  );

  if (!claimed) {
    throw ApiError.forbidden("Invitation is invalid, expired, or already used");
  }

  return { claimed, claimId };
}

export async function finalizeInvitationClaim({
  InvitationModel,
  invitationId,
  claimId,
  acceptedBy,
  now = new Date(),
}) {
  const finalized = await InvitationModel.findOneAndUpdate(
    { _id: invitationId, claimId, usedAt: null, revokedAt: null },
    {
      $set: { usedAt: now, acceptedBy },
      // Keep tokenHash: it is a one-way hash, unique-indexed, and usedAt
      // already guarantees the invitation can never be claimed again.
      $unset: { claimId: 1 },
    },
    { new: true },
  );

  if (!finalized) {
    throw new ApiError(503, "Account created, but invitation finalization failed");
  }

  return finalized;
}

export async function releaseInvitationClaim({
  InvitationModel,
  invitationId,
  claimId,
}) {
  if (!InvitationModel || !invitationId || !claimId) return;
  await InvitationModel.updateOne(
    { _id: invitationId, claimId },
    { $unset: { claimId: 1 } },
  );
}

export async function resendInvitationRecord({
  InvitationModel,
  invitationId,
  token = generateInvitationToken(),
  now = new Date(),
  ttlMs = INVITATION_TTL_MS,
}) {
  if (typeof token !== "string" || !INVITATION_TOKEN_PATTERN.test(token)) {
    throw ApiError.badRequest("A valid invitation token is required");
  }

  const expiresAt = new Date(now.getTime() + ttlMs);
  // Rotating the hash invalidates any previously shared token/link. The
  // filter excludes used, revoked and currently-claimed invitations.
  const updated = await InvitationModel.findOneAndUpdate(
    {
      _id: invitationId,
      usedAt: null,
      revokedAt: null,
      claimId: { $exists: false },
    },
    {
      $set: {
        tokenHash: hashInvitationToken(token),
        expiresAt,
      },
    },
    { new: true },
  );

  if (!updated) {
    const existing = await InvitationModel.findById(invitationId);
    if (!existing) throw ApiError.notFound("Invitation not found");
    if (existing.usedAt) throw ApiError.conflict("Used invitations cannot be resent");
    if (existing.revokedAt) throw ApiError.conflict("Revoked invitations cannot be resent");
    throw ApiError.conflict("Only an active or expired unused invitation can be resent");
  }

  return { invitation: updated, token, expiresAt };
}

export async function revokeInvitationRecord({
  InvitationModel,
  invitationId,
  revokedBy,
  now = new Date(),
}) {
  const existing = await InvitationModel.findById(invitationId);
  if (!existing) throw ApiError.notFound("Invitation not found");

  const updated = await InvitationModel.findOneAndUpdate(
    { _id: invitationId, usedAt: null, revokedAt: null },
    { $set: { revokedAt: now, revokedBy } },
    { new: true },
  );
  if (!updated) {
    throw ApiError.conflict("Only an active, unused invitation can be revoked");
  }
  return updated;
}
