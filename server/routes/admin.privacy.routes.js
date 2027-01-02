import express from "express";

import { privacy, terms } from "../controllers/privacyPolicy.controller.js";
import { protect, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";

function editorRoutes(handlers) {
  const router = express.Router();
  router.use(protect, requirePermission(ADMIN_PERMISSIONS.contentRead));
  router.get("/", handlers.getAdmin);
  router.put("/", requirePermission(ADMIN_PERMISSIONS.contentWrite), handlers.updateAdmin);
  return router;
}

export const adminTermsRoutes = editorRoutes(terms);
export default editorRoutes(privacy);
