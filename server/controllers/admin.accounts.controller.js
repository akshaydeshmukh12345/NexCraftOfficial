import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import {
  ADMIN_ACCOUNT_UPDATE_STATUSES,
  effectiveAccountStatus,
  isKnownAdminRole,
  isTeamMemberAssignablePermission,
} from "../config/admin-permissions.js";
import { validateAdminAccountChange } from "../services/admin-account-policy.js";

const ACTIVE_SUPERADMIN_FILTER = {
  role: "superadmin",
  $or: [{ status: "active" }, { status: { $exists: false } }],
};

function assertOwner(req) {
  if (
    !req.admin ||
    req.admin.role !== "superadmin" ||
    effectiveAccountStatus(req.admin) !== "active"
  ) {
    throw ApiError.forbidden("Owner access is required");
  }
}

function accountResponse(account) {
  return {
    id: String(account._id),
    name: account.name,
    email: account.email,
    role: account.role,
    permissions:
      account.role === "team_member" && Array.isArray(account.permissions)
        ? account.permissions.filter(isTeamMemberAssignablePermission)
        : [],
    status: effectiveAccountStatus(account),
    createdAt: account.createdAt,
  };
}

function normalizeRequestedPermissions(value) {
  if (!Array.isArray(value)) {
    throw ApiError.badRequest("Permissions must be a list");
  }
  const permissions = Array.from(new Set(value));
  for (const permission of permissions) {
    if (typeof permission !== "string" || !isTeamMemberAssignablePermission(permission)) {
      throw ApiError.badRequest("One or more permissions cannot be assigned to a team member");
    }
  }
  return permissions;
}

export function createAdminAccountHandlers({
  AdminModel = Admin,
  startSession = () => mongoose.startSession(),
} = {}) {
  const listAdminAccounts = asyncHandler(async (req, res) => {
    assertOwner(req);
    const accounts = await AdminModel.find({})
      .select("name email role permissions status createdAt")
      .sort({ createdAt: 1, _id: 1 });

    res.status(200).json({
      success: true,
      count: accounts.length,
      data: accounts.map(accountResponse),
    });
  });

  async function applyAccountUpdate(req, res, { body, successMessage }) {
    assertOwner(req);
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw ApiError.badRequest("Invalid account id");
    }

    const requestBody = body || {};
    const hasRole = Object.hasOwn(requestBody, "role");
    const hasStatus = Object.hasOwn(requestBody, "status");
    const hasPermissions = Object.hasOwn(requestBody, "permissions");
    if (!hasRole && !hasStatus && !hasPermissions) {
      throw ApiError.badRequest("Provide a role, status, or permissions to update");
    }

    if (hasRole && !isKnownAdminRole(requestBody.role)) {
      throw ApiError.badRequest("Role must be superadmin, admin, or team_member");
    }
    if (hasStatus && !ADMIN_ACCOUNT_UPDATE_STATUSES.includes(requestBody.status)) {
      throw ApiError.badRequest(
        `Status must be one of: ${ADMIN_ACCOUNT_UPDATE_STATUSES.join(", ")}`,
      );
    }

    const actorId = String(req.admin._id);
    const targetId = String(req.params.id);
    const snapshot = await AdminModel.findById(targetId)
      .select("name email role permissions status createdAt")
      .lean();
    if (!snapshot) throw ApiError.notFound("Admin account not found");

    const nextRole = hasRole ? requestBody.role : snapshot.role;
    const nextStatus = hasStatus ? requestBody.status : effectiveAccountStatus(snapshot);
    const snapshotStatus = effectiveAccountStatus(snapshot);
    const existingPermissions = Array.isArray(snapshot.permissions)
      ? snapshot.permissions.filter(isTeamMemberAssignablePermission)
      : [];

    let nextPermissions = [];
    if (hasPermissions) {
      const requested = normalizeRequestedPermissions(requestBody.permissions);
      if (nextRole !== "team_member" && requested.length > 0) {
        throw ApiError.badRequest("Permissions can only be assigned to team members");
      }
      nextPermissions = nextRole === "team_member" ? requested : [];
    } else if (nextRole === "team_member") {
      nextPermissions = existingPermissions;
    } else {
      nextPermissions = [];
    }

    const clearsLoginLock = nextStatus === "active" && snapshotStatus !== "active";
    const removesActiveSuperadmin =
      snapshot.role === "superadmin" &&
      snapshotStatus === "active" &&
      (nextRole !== "superadmin" || nextStatus !== "active");

    // Fast-fail self role/permission/status changes before opening a
    // transaction or issuing any write.
    validateAdminAccountChange({
      actorId,
      targetId,
      actorRole: req.admin.role,
      targetRole: snapshot.role,
      targetStatus: snapshotStatus,
      nextRole,
      nextStatus,
      activeSuperadminCount: Number.POSITIVE_INFINITY,
      permissionsChanged: hasPermissions,
    });

    if (!removesActiveSuperadmin) {
      const currentRecordFilter = {
        _id: targetId,
        role: snapshot.role,
        status: Object.hasOwn(snapshot, "status")
          ? snapshot.status
          : { $exists: false },
      };
      const updateSet = {
        role: nextRole,
        status: nextStatus,
        permissions: nextPermissions,
        ...(clearsLoginLock
          ? { failedLoginAttempts: 0, loginLockedUntil: null }
          : {}),
      };
      const updated = await AdminModel.findOneAndUpdate(
        currentRecordFilter,
        { $set: updateSet, $inc: { sessionVersion: 1 } },
        { new: true, runValidators: true },
      ).select("name email role permissions status createdAt");
      if (!updated) {
        throw ApiError.conflict("The account changed while this update was being applied. Reload and retry.");
      }

      return res.status(200).json({
        success: true,
        data: accountResponse(updated),
        message: successMessage,
      });
    }

    const session = await startSession();
    let updatedAccount;
    try {
      await session.withTransaction(async () => {
        const target = await AdminModel.findById(targetId)
          .select("+sessionVersion")
          .session(session);
        if (!target) throw ApiError.notFound("Admin account not found");
        const previousTargetStatus = effectiveAccountStatus(target);

        const transactionNextRole = hasRole ? requestBody.role : target.role;
        const transactionNextStatus = hasStatus ? requestBody.status : effectiveAccountStatus(target);
        const transactionRemovesActiveSuperadmin =
          target.role === "superadmin" &&
          effectiveAccountStatus(target) === "active" &&
          (transactionNextRole !== "superadmin" || transactionNextStatus !== "active");

        const activeCount = transactionRemovesActiveSuperadmin
          ? await AdminModel.countDocuments(ACTIVE_SUPERADMIN_FILTER).session(session)
          : Number.POSITIVE_INFINITY;
        validateAdminAccountChange({
          actorId,
          targetId,
          actorRole: req.admin.role,
          targetRole: target.role,
          targetStatus: effectiveAccountStatus(target),
          nextRole: transactionNextRole,
          nextStatus: transactionNextStatus,
          activeSuperadminCount: activeCount,
          permissionsChanged: hasPermissions,
        });

        if (transactionRemovesActiveSuperadmin) {
          // All concurrent superadmin demotions update a shared active account in
          // the same transaction, forcing a write conflict instead of write skew.
          const lockAccount = await AdminModel.findOne({
            ...ACTIVE_SUPERADMIN_FILTER,
            _id: { $ne: target._id },
          })
            .sort({ _id: 1 })
            .session(session)
            .select("+accountMutationVersion");

          if (!lockAccount) {
            throw ApiError.conflict("An active superadmin must remain available");
          }

          await AdminModel.updateOne(
            { _id: lockAccount._id },
            { $inc: { accountMutationVersion: 1 } },
            { session, timestamps: false },
          );
        }

        target.role = transactionNextRole;
        target.status = transactionNextStatus;
        target.permissions = nextPermissions;
        target.sessionVersion = Number(target.sessionVersion || 0) + 1;
        if (transactionNextStatus === "active" && previousTargetStatus !== "active") {
          target.failedLoginAttempts = 0;
          target.loginLockedUntil = null;
        }
        await target.save({ session });
        updatedAccount = accountResponse(target);
      });
    } catch (error) {
      if (
        error.code === 20 ||
        error.codeName === "IllegalOperation" ||
        /transactions are not supported/i.test(error.message || "")
      ) {
        throw new ApiError(
          503,
          "Superadmin demotion or disable requires MongoDB transaction support.",
        );
      }
      throw error;
    } finally {
      await session.endSession();
    }

    res.status(200).json({
      success: true,
      data: updatedAccount,
      message: successMessage,
    });
  }

  const updateAdminAccount = asyncHandler(async (req, res) => {
    return applyAccountUpdate(req, res, {
      body: req.body,
      successMessage: "Admin account updated.",
    });
  });

  const removeAdminAccount = asyncHandler(async (req, res) => {
    return applyAccountUpdate(req, res, {
      body: { status: "revoked" },
      successMessage: "Admin access revoked.",
    });
  });

  return { listAdminAccounts, updateAdminAccount, removeAdminAccount };
}

const accountHandlers = createAdminAccountHandlers();
export const listAdminAccounts = accountHandlers.listAdminAccounts;
export const updateAdminAccount = accountHandlers.updateAdminAccount;
export const removeAdminAccount = accountHandlers.removeAdminAccount;
