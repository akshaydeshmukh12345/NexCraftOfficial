import test from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_PERMISSIONS,
  TEAM_MEMBER_ASSIGNABLE_PERMISSIONS,
  effectiveAccountStatus,
  hasAdminPermission,
  isTeamMemberAssignablePermission,
  sanitizeAssignedPermissions,
} from "../config/admin-permissions.js";
import {
  admin as legacySuperadmin,
  createProtect,
  requireOwner,
  requirePermission,
} from "../middleware/auth.middleware.js";
import { validateAdminAccountChange } from "../services/admin-account-policy.js";
import adminAuthRoutes from "../routes/admin.auth.routes.js";
import adminAccountsRoutes from "../routes/admin.accounts.routes.js";
import adminInvitationsRoutes from "../routes/admin.invitations.routes.js";
import adminDashboardRoutes from "../routes/admin.dashboard.routes.js";
import adminContentRoutes from "../routes/admin.content.routes.js";
import adminWorkspaceRoutes from "../routes/admin.workspace.routes.js";
import enquiryRoutes from "../routes/enquiry.routes.js";
import contactRoutes from "../routes/contact.routes.js";
import serviceRoutes from "../routes/service.routes.js";
import portfolioRoutes from "../routes/portfolio.routes.js";
import testimonialRoutes from "../routes/testimonial.routes.js";
import insightRoutes from "../routes/insight.routes.js";
import newsletterRoutes from "../routes/newsletter.routes.js";
import adminPrivacyRoutes, { adminTermsRoutes } from "../routes/admin.privacy.routes.js";
import faqRoutes from "../routes/faq.routes.js";
import Admin from "../models/Admin.js";
import { createAdminAccountHandlers } from "../controllers/admin.accounts.controller.js";

function invoke(middleware, req = {}) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        resolve({ error: undefined, res: this, req });
        return this;
      },
    };
    middleware(req, res, (error) => resolve({ error, res, req }));
  });
}

function routeLayer(router, path, method) {
  return router.stack.find(
    (layer) => layer.route?.path === path && layer.route.methods[method],
  )?.route;
}

function guards(router, path, method) {
  const route = routeLayer(router, path, method);
  assert.ok(route, `Missing ${method.toUpperCase()} ${path} route`);
  const routeHandlers = route.stack.map((layer) => layer.handle);
  const routerHandlers = router.stack
    .filter((layer) => !layer.route)
    .map((layer) => layer.handle);
  return [...routerHandlers, ...routeHandlers];
}

function assertPermission(router, path, method, permission) {
  const handlers = guards(router, path, method);
  assert.ok(handlers.some((handler) => handler.requiresAuthentication), `${method} ${path} must authenticate`);
  assert.ok(
    handlers.some((handler) => handler.requiredPermission === permission),
    `${method} ${path} must require ${permission}`,
  );
}

test("role permissions are default-deny for team members and restricted for admins", () => {
  const legacyAdmin = { role: "admin" };
  const activeAdmin = { role: "admin", status: "active" };
  const owner = { role: "superadmin", status: "active" };
  const teamMember = {
    role: "team_member",
    status: "active",
    permissions: [
      ADMIN_PERMISSIONS.enquiriesRead,
      ADMIN_PERMISSIONS.accountsManage,
      ADMIN_PERMISSIONS.contentPublish,
      ADMIN_PERMISSIONS.activityRead,
      "not:a-real-permission",
    ],
  };
  const emptyTeamMember = { role: "team_member", status: "active", permissions: [] };

  assert.equal(effectiveAccountStatus(legacyAdmin), "active");
  assert.equal(hasAdminPermission(legacyAdmin, ADMIN_PERMISSIONS.dashboardRead), true);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.contentWrite), true);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.contentPublish), false);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.contentDelete), false);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.accountsManage), false);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.settingsManage), false);
  assert.equal(hasAdminPermission(activeAdmin, ADMIN_PERMISSIONS.activityRead), false);
  assert.equal(hasAdminPermission(owner, ADMIN_PERMISSIONS.settingsManage), true);
  assert.equal(hasAdminPermission(owner, ADMIN_PERMISSIONS.activityRead), true);
  assert.equal(hasAdminPermission(owner, ADMIN_PERMISSIONS.accountsManage), true);

  assert.equal(hasAdminPermission(teamMember, ADMIN_PERMISSIONS.enquiriesRead), true);
  assert.equal(hasAdminPermission(teamMember, ADMIN_PERMISSIONS.accountsManage), false);
  assert.equal(hasAdminPermission(teamMember, ADMIN_PERMISSIONS.contentPublish), false);
  assert.equal(hasAdminPermission(teamMember, ADMIN_PERMISSIONS.activityRead), false);
  assert.equal(hasAdminPermission(teamMember, "not:a-real-permission"), false);
  assert.equal(hasAdminPermission(emptyTeamMember, ADMIN_PERMISSIONS.dashboardRead), false);
  assert.equal(hasAdminPermission({ ...teamMember, role: "unknown" }, ADMIN_PERMISSIONS.enquiriesRead), false);

  for (const status of ["pending", "disabled", "suspended", "revoked", "inactive"]) {
    assert.equal(hasAdminPermission({ role: "superadmin", status }, ADMIN_PERMISSIONS.dashboardRead), false);
    assert.equal(effectiveAccountStatus({ status }), status);
  }

  assert.equal(isTeamMemberAssignablePermission(ADMIN_PERMISSIONS.accountsManage), false);
  assert.equal(isTeamMemberAssignablePermission(ADMIN_PERMISSIONS.contentPublish), false);
  assert.equal(isTeamMemberAssignablePermission(ADMIN_PERMISSIONS.contentDelete), false);
  assert.equal(isTeamMemberAssignablePermission(ADMIN_PERMISSIONS.activityRead), false);
  assert.equal(isTeamMemberAssignablePermission(ADMIN_PERMISSIONS.enquiriesRead), true);
  assert.deepEqual(
    sanitizeAssignedPermissions("team_member", [
      ADMIN_PERMISSIONS.enquiriesRead,
      ADMIN_PERMISSIONS.enquiriesRead,
      ADMIN_PERMISSIONS.accountsManage,
    ]),
    [ADMIN_PERMISSIONS.enquiriesRead],
  );
  assert.deepEqual(sanitizeAssignedPermissions("admin", [ADMIN_PERMISSIONS.enquiriesRead]), []);
  assert.ok(TEAM_MEMBER_ASSIGNABLE_PERMISSIONS.includes(ADMIN_PERMISSIONS.projectsRead));

  assert.deepEqual(Admin.schema.path("role").enumValues, ["superadmin", "admin", "team_member"]);
  assert.equal(Admin.schema.path("status").defaultValue, "active");
  assert.deepEqual(Admin.schema.path("status").enumValues, [
    "pending",
    "active",
    "disabled",
    "suspended",
    "revoked",
    "inactive",
  ]);
  assert.equal(Admin.schema.path("sessionVersion").defaultValue, 0);
});

test("permission and owner middleware deny restricted roles without clearing the session", async () => {
  const denied = await invoke(
    requirePermission(ADMIN_PERMISSIONS.contentPublish),
    { admin: { _id: "a1", role: "admin", status: "active" } },
  );
  assert.equal(denied.error?.status, 403);

  const teamDenied = await invoke(
    requirePermission(ADMIN_PERMISSIONS.accountsManage),
    { admin: { _id: "t1", role: "team_member", status: "active", permissions: [ADMIN_PERMISSIONS.enquiriesRead] } },
  );
  assert.equal(teamDenied.error?.status, 403);

  const ownerResult = await invoke(
    requirePermission(ADMIN_PERMISSIONS.contentPublish),
    { admin: { _id: "s1", role: "superadmin", status: "active" } },
  );
  assert.equal(ownerResult.error, undefined);

  const ownerOnly = await invoke(requireOwner, {
    admin: { _id: "a1", role: "admin", status: "active" },
  });
  assert.equal(ownerOnly.error?.status, 403);

  const ownerAllowed = await invoke(requireOwner, {
    admin: { _id: "s1", role: "superadmin", status: "active" },
  });
  assert.equal(ownerAllowed.error, undefined);

  let statusCode = 200;
  let nextError;
  await legacySuperadmin(
    { admin: { role: "admin" } },
    { status(code) { statusCode = code; return this; } },
    (error) => { nextError = error; },
  );
  assert.equal(statusCode, 403);
  assert.match(nextError.message, /Not authorized as superadmin/);
});

test("protect rejects missing, expired, inactive, unknown-role and revoked sessions", async () => {
  const noToken = await invoke(createProtect({ AdminModel: {} }), { headers: {} });
  assert.equal(noToken.res.statusCode, 401);

  const expired = await invoke(
    createProtect({
      AdminModel: {},
      verifyToken() {
        const error = new Error("expired");
        error.name = "TokenExpiredError";
        throw error;
      },
    }),
    { headers: { authorization: "Bearer expired" } },
  );
  assert.equal(expired.res.statusCode, 401);
  assert.match(expired.error.message, /Session expired/);

  const pending = await invoke(
    createProtect({
      AdminModel: {
        findById: () => ({ select: async () => ({ _id: "a1", role: "admin", status: "pending" }) }),
      },
      verifyToken: () => ({ id: "a1", role: "superadmin" }),
    }),
    { headers: { authorization: "Bearer valid-signature" } },
  );
  assert.equal(pending.res.statusCode, 401);
  assert.match(pending.error.message, /not active/);

  const revoked = await invoke(
    createProtect({
      AdminModel: {
        findById: () => ({
          select: async () => ({ _id: "a1", role: "admin", status: "active", sessionVersion: 2 }),
        }),
      },
      verifyToken: () => ({ id: "a1", role: "admin", sessionVersion: 1 }),
    }),
    { headers: { authorization: "Bearer valid-signature" } },
  );
  assert.equal(revoked.res.statusCode, 401);
  assert.match(revoked.error.message, /Session has been revoked/);

  const unknownRole = await invoke(
    createProtect({
      AdminModel: {
        findById: () => ({
          select: async () => ({ _id: "a1", role: "owner", status: "active", sessionVersion: 0 }),
        }),
      },
      verifyToken: () => ({ id: "a1", sessionVersion: 0 }),
    }),
    { headers: { authorization: "Bearer valid-signature" } },
  );
  assert.equal(unknownRole.res.statusCode, 401);
  assert.match(unknownRole.error.message, /role is not recognized/);

  const missingAccount = await invoke(
    createProtect({
      AdminModel: { findById: () => ({ select: async () => null }) },
      verifyToken: () => ({ id: "gone", role: "superadmin" }),
    }),
    { headers: { authorization: "Bearer valid-signature" } },
  );
  assert.equal(missingAccount.res.statusCode, 401);

  const purposeRestricted = await invoke(
    createProtect({
      AdminModel: { findById: () => ({ select: async () => ({ _id: "a1", role: "superadmin", status: "active" }) }) },
      verifyToken: () => ({ id: "a1", purpose: "phone_enrollment" }),
    }),
    { headers: { authorization: "Bearer restricted" } },
  );
  assert.equal(purposeRestricted.res.statusCode, 401);
  assert.match(purposeRestricted.error.message, /purpose is restricted/);

  const currentSession = await invoke(
    createProtect({
      AdminModel: {
        findById: () => ({
          select: async () => ({ _id: "a1", role: "admin", status: "active", sessionVersion: 2 }),
        }),
      },
      verifyToken: () => ({ id: "a1", role: "superadmin", sessionVersion: 2 }),
    }),
    { headers: { authorization: "Bearer valid-signature" } },
  );
  assert.equal(currentSession.error, undefined);
  assert.equal(currentSession.req.admin.role, "admin");
});

test("permissions use the current database role rather than JWT role claims", async () => {
  const result = await invoke(
    createProtect({
      AdminModel: {
        findById: () => ({
          select: async () => ({ _id: "a1", role: "admin", status: "active", sessionVersion: 0 }),
        }),
      },
      verifyToken: () => ({ id: "a1", role: "superadmin", sessionVersion: 0 }),
    }),
    { headers: { authorization: "Bearer signed-token" } },
  );
  assert.equal(result.error, undefined);
  assert.equal(result.req.admin.role, "admin");
  assert.equal(hasAdminPermission(result.req.admin, ADMIN_PERMISSIONS.accountsManage), false);
});

test("account policy blocks self role, permission or status changes and loss of the last active superadmin", () => {
  const baseline = {
    actorId: "owner-1",
    targetId: "owner-2",
    actorRole: "superadmin",
    targetRole: "superadmin",
    targetStatus: "active",
    nextRole: "admin",
    nextStatus: "active",
    activeSuperadminCount: 2,
  };

  assert.throws(
    () => validateAdminAccountChange({ ...baseline, targetId: "owner-1" }),
    /demote your own account/,
  );
  assert.throws(
    () => validateAdminAccountChange({
      ...baseline,
      targetId: "owner-1",
      nextRole: "superadmin",
      nextStatus: "superadmin",
      permissionsChanged: true,
    }),
    /cannot change your own permissions/,
  );
  assert.throws(
    () => validateAdminAccountChange({
      ...baseline,
      targetId: "owner-1",
      targetRole: "team_member",
      actorRole: "admin",
      nextRole: "admin",
      nextStatus: "active",
    }),
    /own role/,
  );
  assert.throws(
    () => validateAdminAccountChange({ ...baseline, targetId: "owner-1", nextRole: "superadmin", nextStatus: "disabled" }),
    /disable your own account/,
  );
  assert.throws(
    () => validateAdminAccountChange({ ...baseline, activeSuperadminCount: 1 }),
    /last active superadmin/,
  );
  assert.equal(validateAdminAccountChange(baseline).removesActiveSuperadmin, true);
});

function ownerReq(overrides = {}) {
  return {
    admin: { _id: "507f191e810c19729de860ea", role: "superadmin", status: "active" },
    ...overrides,
  };
}

test("owner can approve a pending admin through a mocked single-document update", async () => {
  const id = "507f1f77bcf86cd799439011";
  let updateFilter;
  let update;
  let updateOptions;
  const AdminModel = {
    findById() {
      return {
        select() {
          return {
            lean: async () => ({
              _id: id,
              name: "Pending",
              email: "pending@example.test",
              role: "admin",
              permissions: [],
              status: "pending",
            }),
          };
        },
      };
    },
    findOneAndUpdate(filter, values, options) {
      updateFilter = filter;
      update = values;
      updateOptions = options;
      return {
        select: async () => ({
          _id: id,
          name: "Pending",
          email: "pending@example.test",
          role: values.$set.role,
          permissions: values.$set.permissions,
          status: values.$set.status,
          createdAt: new Date("2026-01-01T00:00:00Z"),
        }),
      };
    },
  };
  const { updateAdminAccount } = createAdminAccountHandlers({ AdminModel });
  const result = await invoke(
    updateAdminAccount,
    { params: { id }, body: { status: "active" }, ...ownerReq() },
  );
  assert.equal(result.error, undefined);
  assert.equal(result.res.statusCode, 200);
  assert.deepEqual(updateFilter, { _id: id, role: "admin", status: "pending" });
  assert.deepEqual(update.$set, {
    role: "admin",
    status: "active",
    permissions: [],
    failedLoginAttempts: 0,
    loginLockedUntil: null,
  });
  assert.deepEqual(update.$inc, { sessionVersion: 1 });
  assert.equal(updateOptions.runValidators, true);
  assert.equal(result.res.body.data.status, "active");
  assert.equal("password" in result.res.body.data, false);
});

test("owner can assign only allowlisted operational permissions to team members", async () => {
  const id = "507f1f77bcf86cd799439011";
  let update;
  const AdminModel = {
    findById() {
      return {
        select() {
          return {
            lean: async () => ({
              _id: id,
              name: "Member",
              email: "member@example.test",
              role: "team_member",
              permissions: [],
              status: "active",
            }),
          };
        },
      };
    },
    findOneAndUpdate(filter, values) {
      update = values;
      return {
        select: async () => ({
          _id: id,
          name: "Member",
          email: "member@example.test",
          role: values.$set.role,
          permissions: values.$set.permissions,
          status: values.$set.status,
        }),
      };
    },
  };
  const { updateAdminAccount } = createAdminAccountHandlers({ AdminModel });
  const allowed = await invoke(updateAdminAccount, {
    params: { id },
    body: { permissions: [ADMIN_PERMISSIONS.enquiriesRead, ADMIN_PERMISSIONS.enquiriesRead] },
    ...ownerReq(),
  });
  assert.equal(allowed.error, undefined);
  assert.deepEqual(update.$set.permissions, [ADMIN_PERMISSIONS.enquiriesRead]);
  assert.equal(update.$set.status, "active");

  const denied = await invoke(updateAdminAccount, {
    params: { id },
    body: { permissions: [ADMIN_PERMISSIONS.accountsManage] },
    ...ownerReq(),
  });
  assert.equal(denied.error?.status, 400);
  assert.match(denied.error.message, /cannot be assigned/);
});

test("owner cannot change their own role, permissions or status through the accounts endpoint", async () => {
  const id = "507f1f77bcf86cd799439011";
  let updates = 0;
  const AdminModel = {
    findById() {
      return {
        select() {
          return {
            lean: async () => ({
              _id: id,
              name: "Owner",
              email: "owner@example.test",
              role: "superadmin",
              permissions: [],
              status: "active",
            }),
          };
        },
      };
    },
    findOneAndUpdate() {
      updates += 1;
      throw new Error("must not update");
    },
  };
  const { updateAdminAccount, removeAdminAccount } = createAdminAccountHandlers({ AdminModel });
  const req = (body) => ({ params: { id }, body, admin: { _id: id, role: "superadmin", status: "active" } });

  const demote = await invoke(updateAdminAccount, req({ role: "admin" }));
  assert.equal(demote.error?.status, 403);
  const disable = await invoke(updateAdminAccount, req({ status: "disabled" }));
  assert.equal(disable.error?.status, 403);
  const permissions = await invoke(updateAdminAccount, req({ permissions: [ADMIN_PERMISSIONS.enquiriesRead] }));
  assert.equal(permissions.error?.status, 400);
  assert.match(permissions.error.message, /only be assigned to team members/);
  const revoke = await invoke(removeAdminAccount, req({}));
  assert.equal(revoke.error?.status, 403);
  assert.equal(updates, 0);
});

test("non-owner roles cannot call owner-only account handlers", async () => {
  const { listAdminAccounts, updateAdminAccount } = createAdminAccountHandlers({
    AdminModel: { find() { throw new Error("must not query"); } },
  });
  for (const role of ["admin", "team_member"]) {
    const listResult = await invoke(listAdminAccounts, {
      admin: { _id: "a1", role, status: "active", permissions: [ADMIN_PERMISSIONS.enquiriesRead] },
    });
    assert.equal(listResult.error?.status, 403);
    const updateResult = await invoke(updateAdminAccount, {
      params: { id: "507f1f77bcf86cd799439011" },
      body: { status: "active" },
      admin: { _id: "a1", role, status: "active" },
    });
    assert.equal(updateResult.error?.status, 403);
  }
});

test("admin account listing never returns passwords or reset tokens", async () => {
  const AdminModel = {
    find() {
      return {
        select() {
          return {
            sort: async () => [{
              _id: "507f1f77bcf86cd799439011",
              name: "Account",
              email: "account@example.test",
              role: "admin",
              status: "pending",
              password: "not-returned",
              resetPasswordToken: "not-returned",
              createdAt: new Date("2026-01-01T00:00:00Z"),
            }],
          };
        },
      };
    },
  };
  const { listAdminAccounts } = createAdminAccountHandlers({ AdminModel });
  const result = await invoke(listAdminAccounts, ownerReq());
  assert.equal(result.error, undefined);
  const account = result.res.body.data[0];
  assert.equal(account.status, "pending");
  assert.equal("password" in account, false);
  assert.equal("resetPasswordToken" in account, false);
});

test("account endpoint refuses to disable the last active superadmin without saving", async () => {
  const ownerId = "507f1f77bcf86cd799439011";
  let saveCalls = 0;
  const owner = {
    _id: ownerId,
    name: "Owner",
    email: "owner@example.test",
    role: "superadmin",
    status: "active",
    createdAt: new Date("2026-01-01T00:00:00Z"),
    save: async () => { saveCalls += 1; },
  };
  const AdminModel = {
    findById: () => ({
      select: () => ({
        lean: async () => owner,
        session: async () => owner,
      }),
    }),
    countDocuments: () => ({ session: async () => 1 }),
    findOne: () => { throw new Error("must not lock an account when last owner is rejected"); },
  };
  const session = {
    withTransaction: async (operation) => operation(),
    endSession: async () => {},
  };
  const { updateAdminAccount } = createAdminAccountHandlers({
    AdminModel,
    startSession: async () => session,
  });
  const result = await invoke(updateAdminAccount, {
    params: { id: ownerId },
    body: { status: "disabled" },
    ...ownerReq(),
  });
  assert.equal(result.error?.status, 409);
  assert.match(result.error.message, /last active superadmin/);
  assert.equal(saveCalls, 0);
});

test("existing route guards distinguish public, read, write, publish, delete and owner-only actions", () => {
  for (const path of ["/stats", "/enquiries/recent", "/enquiries/status-counts", "/projects/counts", "/testimonials/counts", "/faqs/counts"]) {
    assertPermission(adminDashboardRoutes, path, "get", ADMIN_PERMISSIONS.dashboardRead);
  }
  for (const path of ["/portfolio", "/testimonials", "/faqs", "/services"]) {
    assertPermission(adminContentRoutes, path, "get", ADMIN_PERMISSIONS.contentRead);
  }

  assert.equal(guards(adminAuthRoutes, "/login", "post").some((handler) => handler.requiresAuthentication), false);
  assert.equal(guards(adminAuthRoutes, "/invitation/validate", "post").some((handler) => handler.requiresAuthentication), false);
  assert.equal(guards(adminAuthRoutes, "/signup-otp", "post").some((handler) => handler.requiresAuthentication), false);
  assert.equal(routeLayer(adminAuthRoutes, "/signup-sms-otp", "post"), undefined);
  assert.equal(guards(adminAuthRoutes, "/register", "post").some((handler) => handler.requiresAuthentication), false);
  assert.ok(guards(adminAuthRoutes, "/me", "get").some((handler) => handler.requiresAuthentication));
  assert.ok(guards(adminAuthRoutes, "/logout", "post").some((handler) => handler.requiresAuthentication));

  for (const [path, method] of [
    ["/", "get"],
    ["/:id", "patch"],
    ["/:id", "delete"],
  ]) {
    const handlers = guards(adminAccountsRoutes, path, method);
    assert.ok(handlers.some((handler) => handler.requiresAuthentication));
    assert.ok(handlers.some((handler) => handler.requiredPermission === ADMIN_PERMISSIONS.accountsManage));
    assert.ok(handlers.some((handler) => handler.requiredRole === "superadmin"));
  }
  for (const [path, method] of [
    ["/", "get"],
    ["/", "post"],
    ["/:id/resend", "post"],
    ["/:id", "delete"],
  ]) {
    const handlers = guards(adminInvitationsRoutes, path, method);
    assert.ok(handlers.some((handler) => handler.requiresAuthentication));
    assert.ok(handlers.some((handler) => handler.requiredPermission === ADMIN_PERMISSIONS.accountsManage));
    assert.ok(handlers.some((handler) => handler.requiredRole === "superadmin"));
  }

  assert.ok(guards(adminWorkspaceRoutes, "/activity", "get").length > 0);
  const activityRoute = routeLayer(adminWorkspaceRoutes, "/activity", "get");
  assert.ok(activityRoute.stack.some((layer) => layer.handle.requiredPermission === ADMIN_PERMISSIONS.activityRead));

  assert.equal(guards(enquiryRoutes, "/", "post").some((handler) => handler.requiresAuthentication), false);
  assertPermission(enquiryRoutes, "/", "get", ADMIN_PERMISSIONS.enquiriesRead);
  assertPermission(enquiryRoutes, "/:id", "get", ADMIN_PERMISSIONS.enquiriesRead);
  assertPermission(enquiryRoutes, "/:id/status", "patch", ADMIN_PERMISSIONS.enquiriesUpdate);
  assertPermission(enquiryRoutes, "/:id/notes", "patch", ADMIN_PERMISSIONS.enquiriesUpdate);

  assert.equal(guards(contactRoutes, "/", "post").some((handler) => handler.requiresAuthentication), false);
  assertPermission(contactRoutes, "/", "get", ADMIN_PERMISSIONS.contactsRead);
  assertPermission(contactRoutes, "/:id", "get", ADMIN_PERMISSIONS.contactsRead);
  assertPermission(contactRoutes, "/:id/status", "patch", ADMIN_PERMISSIONS.contactsUpdate);

  assert.equal(guards(serviceRoutes, "/", "get").some((handler) => handler.requiresAuthentication), false);
  assertPermission(serviceRoutes, "/", "post", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(serviceRoutes, "/:id", "patch", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(serviceRoutes, "/:id", "delete", ADMIN_PERMISSIONS.contentDelete);

  assert.equal(guards(portfolioRoutes, "/", "get").some((handler) => handler.requiresAuthentication), false);
  assertPermission(portfolioRoutes, "/", "post", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(portfolioRoutes, "/:id", "patch", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(portfolioRoutes, "/:id/publish", "patch", ADMIN_PERMISSIONS.contentPublish);

  assert.equal(guards(testimonialRoutes, "/", "get").some((handler) => handler.requiresAuthentication), false);
  assertPermission(testimonialRoutes, "/", "post", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(testimonialRoutes, "/:id", "patch", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(testimonialRoutes, "/:id", "delete", ADMIN_PERMISSIONS.contentDelete);
  assertPermission(testimonialRoutes, "/:id/publish", "patch", ADMIN_PERMISSIONS.contentPublish);

  assert.equal(guards(faqRoutes, "/", "get").some((handler) => handler.requiresAuthentication), false);
  assertPermission(faqRoutes, "/", "post", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(faqRoutes, "/:id", "patch", ADMIN_PERMISSIONS.contentWrite);
  assertPermission(faqRoutes, "/:id", "delete", ADMIN_PERMISSIONS.contentDelete);
  assertPermission(faqRoutes, "/:id/toggle", "patch", ADMIN_PERMISSIONS.contentPublish);
});

test("CMS mutations and newsletter addresses require the appropriate admin permissions", () => {
  const permissions = ADMIN_PERMISSIONS;
  assertPermission(enquiryRoutes, "/:id", "patch", permissions.enquiriesUpdate);
  assertPermission(serviceRoutes, "/:id/publish", "patch", permissions.contentPublish);
  assertPermission(portfolioRoutes, "/:id", "delete", permissions.contentDelete);
  assertPermission(insightRoutes, "/admin/list", "get", permissions.contentRead);
  assertPermission(insightRoutes, "/", "post", permissions.contentWrite);
  assertPermission(insightRoutes, "/images", "post", permissions.contentWrite);
  assertPermission(insightRoutes, "/:id", "patch", permissions.contentWrite);
  assertPermission(insightRoutes, "/:id/publish", "patch", permissions.contentPublish);
  assertPermission(insightRoutes, "/:id", "delete", permissions.contentDelete);
  assertPermission(adminPrivacyRoutes, "/", "get", permissions.contentRead);
  assertPermission(adminPrivacyRoutes, "/", "put", permissions.contentWrite);
  assertPermission(adminTermsRoutes, "/", "get", permissions.contentRead);
  assertPermission(adminTermsRoutes, "/", "put", permissions.contentWrite);
  assertPermission(newsletterRoutes, "/subscribers", "get", permissions.contactsRead);
});
