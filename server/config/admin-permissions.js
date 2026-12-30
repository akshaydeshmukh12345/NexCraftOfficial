export const ADMIN_PERMISSIONS = Object.freeze({
  dashboardRead: "dashboard:read",
  enquiriesRead: "enquiries:read",
  enquiriesUpdate: "enquiries:update",
  contactsRead: "contacts:read",
  contactsUpdate: "contacts:update",
  contentRead: "content:read",
  contentWrite: "content:write",
  contentPublish: "content:publish",
  contentDelete: "content:delete",
  accountsManage: "accounts:manage",
  settingsManage: "settings:manage",
  clientsRead: "clients:read",
  clientsWrite: "clients:write",
  projectsRead: "projects:read",
  projectsWrite: "projects:write",
  teamRead: "team:read",
  teamWrite: "team:write",
  activityRead: "activity:read",
});

// Only these operational permissions may be assigned to a TEAM_MEMBER.
// Account management, settings, publishing/deleting content and the audit log
// remain owner-only capabilities and are never grantable to a team member.
export const TEAM_MEMBER_ASSIGNABLE_PERMISSIONS = Object.freeze([
  ADMIN_PERMISSIONS.dashboardRead,
  ADMIN_PERMISSIONS.enquiriesRead,
  ADMIN_PERMISSIONS.enquiriesUpdate,
  ADMIN_PERMISSIONS.contactsRead,
  ADMIN_PERMISSIONS.contactsUpdate,
  ADMIN_PERMISSIONS.contentRead,
  ADMIN_PERMISSIONS.contentWrite,
  ADMIN_PERMISSIONS.clientsRead,
  ADMIN_PERMISSIONS.clientsWrite,
  ADMIN_PERMISSIONS.projectsRead,
  ADMIN_PERMISSIONS.projectsWrite,
  ADMIN_PERMISSIONS.teamRead,
  ADMIN_PERMISSIONS.teamWrite,
]);

export const TEAM_MEMBER_ASSIGNABLE_PERMISSION_SET = new Set(
  TEAM_MEMBER_ASSIGNABLE_PERMISSIONS,
);

export const ADMIN_ROLES = Object.freeze(["superadmin", "admin", "team_member"]);
export const ADMIN_ACCOUNT_UPDATE_STATUSES = Object.freeze([
  "active",
  "disabled",
  "suspended",
  "revoked",
]);

const permissionsByRole = Object.freeze({
  admin: new Set([
    ADMIN_PERMISSIONS.dashboardRead,
    ADMIN_PERMISSIONS.enquiriesRead,
    ADMIN_PERMISSIONS.enquiriesUpdate,
    ADMIN_PERMISSIONS.contactsRead,
    ADMIN_PERMISSIONS.contactsUpdate,
    ADMIN_PERMISSIONS.clientsRead,
    ADMIN_PERMISSIONS.clientsWrite,
    ADMIN_PERMISSIONS.projectsRead,
    ADMIN_PERMISSIONS.projectsWrite,
    ADMIN_PERMISSIONS.teamRead,
    ADMIN_PERMISSIONS.teamWrite,
    ADMIN_PERMISSIONS.contentRead,
    ADMIN_PERMISSIONS.contentWrite,
  ]),
  superadmin: new Set(Object.values(ADMIN_PERMISSIONS)),
});

const KNOWN_ROLES = new Set(ADMIN_ROLES);

export function effectiveAccountStatus(account) {
  // Documents created before the status field was added remain active.
  return account?.status || "active";
}

export function hasAdminPermission(account, permission) {
  if (!account || effectiveAccountStatus(account) !== "active") return false;

  if (account.role === "superadmin") return true;
  if (account.role === "admin") {
    return permissionsByRole.admin.has(permission);
  }

  // Default-deny for team members: only explicitly assigned, operational
  // permissions are effective. Anything stored outside the allowlist is ignored.
  if (account.role === "team_member") {
    if (!TEAM_MEMBER_ASSIGNABLE_PERMISSION_SET.has(permission)) return false;
    return Array.isArray(account.permissions) && account.permissions.includes(permission);
  }

  return false;
}

export function isKnownAdminRole(role) {
  return KNOWN_ROLES.has(role);
}

export function isTeamMemberAssignablePermission(permission) {
  return TEAM_MEMBER_ASSIGNABLE_PERMISSION_SET.has(permission);
}

export function sanitizeAssignedPermissions(role, permissions) {
  if (role !== "team_member" || !Array.isArray(permissions)) return [];
  return Array.from(
    new Set(
      permissions.filter(
        (permission) =>
          typeof permission === "string" &&
          TEAM_MEMBER_ASSIGNABLE_PERMISSION_SET.has(permission),
      ),
    ),
  );
}
