import express from "express";
import multer from "multer";

import {
  getInsights,
  getInsightBySlug,
  getAdminInsights,
  createInsight,
  updateInsight,
  toggleInsightPublish,
  deleteInsight,
  getInsightImage,
  uploadInsightImage,
} from "../controllers/insight.controller.js";

import { protect, requirePermission } from "../middleware/auth.middleware.js";

import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
});

router.get("/images/:id", getInsightImage);
router.post(
  "/images",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentWrite),
  upload.single("image"),
  uploadInsightImage,
);

// Public routes
router.get("/", getInsights);
router.get("/:slug", getInsightBySlug);

// Admin routes
router.get(
  "/admin/list",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentRead),
  getAdminInsights,
);

router.post(
  "/",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentWrite),
  createInsight,
);

router.patch(
  "/:id",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentWrite),
  updateInsight,
);

router.patch(
  "/:id/publish",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentPublish),
  toggleInsightPublish,
);

router.delete(
  "/:id",
  protect,
  requirePermission(ADMIN_PERMISSIONS.contentDelete),
  deleteInsight,
);

export default router;
