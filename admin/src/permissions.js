export const ADMIN_PERMISSION = Object.freeze({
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

// Operational permissions that an owner may assign to a TEAM_MEMBER.
// Account management, global settings, publishing/deleting content and the
// audit log stay owner-only on the server and are intentionally excluded here.
export const TEAM_MEMBER_ASSIGNABLE_PERMISSIONS = Object.freeze([
  ADMIN_PERMISSION.dashboardRead,
  ADMIN_PERMISSION.enquiriesRead,
  ADMIN_PERMISSION.enquiriesUpdate,
  ADMIN_PERMISSION.contactsRead,
  ADMIN_PERMISSION.contactsUpdate,
  ADMIN_PERMISSION.contentRead,
  ADMIN_PERMISSION.contentWrite,
  ADMIN_PERMISSION.clientsRead,
  ADMIN_PERMISSION.clientsWrite,
  ADMIN_PERMISSION.projectsRead,
  ADMIN_PERMISSION.projectsWrite,
  ADMIN_PERMISSION.teamRead,
  ADMIN_PERMISSION.teamWrite,
]);

const permissionsByRole = {
  admin: new Set([
    ADMIN_PERMISSION.dashboardRead,
    ADMIN_PERMISSION.enquiriesRead,
    ADMIN_PERMISSION.enquiriesUpdate,
    ADMIN_PERMISSION.contactsRead,
    ADMIN_PERMISSION.contactsUpdate,
    ADMIN_PERMISSION.clientsRead,
    ADMIN_PERMISSION.clientsWrite,
    ADMIN_PERMISSION.projectsRead,
    ADMIN_PERMISSION.projectsWrite,
    ADMIN_PERMISSION.teamRead,
    ADMIN_PERMISSION.teamWrite,
    ADMIN_PERMISSION.contentRead,
    ADMIN_PERMISSION.contentWrite,
  ]),
  superadmin: new Set(Object.values(ADMIN_PERMISSION)),
  team_member: new Set(TEAM_MEMBER_ASSIGNABLE_PERMISSIONS),
};

export function hasPermission(account, permission) {
  if (!account || (account.status && account.status !== "active")) return false;
  if (account.role === "superadmin") return true;
  if (account.role === "admin") {
    return permissionsByRole.admin.has(permission);
  }
  if (account.role === "team_member") {
    return (
      permissionsByRole.team_member.has(permission) &&
      Array.isArray(account.permissions) &&
      account.permissions.includes(permission)
    );
  }
  return false;
}
