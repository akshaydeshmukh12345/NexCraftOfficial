import express from "express";

import {
  listAdminAccounts,
  removeAdminAccount,
  updateAdminAccount,
} from "../controllers/admin.accounts.controller.js";
import { protect, requireOwner, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";
import { rateLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.use(protect, requirePermission(ADMIN_PERMISSIONS.accountsManage), requireOwner);
router.route("/").get(listAdminAccounts);
router.route("/:id").patch(updateAdminAccount).delete(removeAdminAccount);

export default router;
