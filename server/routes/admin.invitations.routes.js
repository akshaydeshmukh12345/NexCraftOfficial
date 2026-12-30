import express from "express";

import {
  createInvitation,
  listInvitations,
  resendInvitation,
  revokeInvitation,
} from "../controllers/admin.invitations.controller.js";
import { protect, requireOwner, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";
import { rateLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

// Owner-only invitation management. requirePermission is default-deny and
// requireOwner adds a second explicit owner role check.
router.use(protect, requirePermission(ADMIN_PERMISSIONS.accountsManage), requireOwner);
router.route("/").get(listInvitations).post(
  rateLimit({ scope: "admin-invitation-create", windowMs: 60 * 60 * 1000, max: 20 }),
  createInvitation,
);
router.route("/:id/resend").post(
  rateLimit({ scope: "admin-invitation-resend", windowMs: 60 * 60 * 1000, max: 20 }),
  resendInvitation,
);
router.route("/:id").delete(revokeInvitation);

export default router;
