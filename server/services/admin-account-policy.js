import ApiError from "../utils/ApiError.js";

export function validateAdminAccountChange({
  actorId,
  targetId,
  actorRole,
  targetRole,
  targetStatus,
  nextRole,
  nextStatus,
  activeSuperadminCount,
  permissionsChanged = false,
}) {
  if (String(actorId) === String(targetId)) {
    if (nextRole !== targetRole) {
      if (actorRole === "superadmin" && targetRole === "superadmin" && nextRole !== "superadmin") {
        throw ApiError.forbidden("You cannot demote your own account");
      }
      throw ApiError.forbidden("You cannot change your own role");
    }
    if (permissionsChanged) {
      throw ApiError.forbidden("You cannot change your own permissions");
    }
    if (nextStatus !== targetStatus) {
      if (nextStatus === "disabled") {
        throw ApiError.forbidden("You cannot disable your own account");
      }
      throw ApiError.forbidden("You cannot change your own account status");
    }
  }

  const removesActiveSuperadmin =
    targetRole === "superadmin" &&
    targetStatus === "active" &&
    (nextRole !== "superadmin" || nextStatus !== "active");

  if (removesActiveSuperadmin && activeSuperadminCount <= 1) {
    throw ApiError.conflict("The last active superadmin cannot be disabled or demoted");
  }

  return { removesActiveSuperadmin };
}
