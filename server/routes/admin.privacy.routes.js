import express from "express";

import {
  getAdminPrivacyPolicy,
  updateAdminPrivacyPolicy,
} from "../controllers/privacyPolicy.controller.js";
import { protect, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";

const router = express.Router();

// Admin-only: drafts and unpublished privacy content stay private.
router.use(protect, requirePermission(ADMIN_PERMISSIONS.contentRead));

router.get("/", getAdminPrivacyPolicy);
router.put(
  "/",
  requirePermission(ADMIN_PERMISSIONS.contentWrite),
  updateAdminPrivacyPolicy,
);

export default router;
