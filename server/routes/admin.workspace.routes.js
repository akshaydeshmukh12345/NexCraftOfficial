import { invite, revoke } from "../controllers/portal.controller.js";
import { rateLimit } from "../middleware/rateLimit.middleware.js";
import express from "express";
import { clients, projects, team, createClientFromWonEnquiry, exportClients, exportProjects, exportTeam } from "../controllers/admin.workspace.controller.js";
import { activity } from "../controllers/admin.activity.controller.js";
import { protect, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";

const router = express.Router();
router.use(protect);
router.get("/activity", requirePermission(ADMIN_PERMISSIONS.activityRead), activity.list);
router.get("/clients", requirePermission(ADMIN_PERMISSIONS.clientsRead), clients.list);
router.get("/clients/export.csv", requirePermission(ADMIN_PERMISSIONS.clientsRead), exportClients);
router.post("/clients", requirePermission(ADMIN_PERMISSIONS.clientsWrite), clients.create);
router.get("/clients/:id", requirePermission(ADMIN_PERMISSIONS.clientsRead), clients.read);
router.patch("/clients/:id", requirePermission(ADMIN_PERMISSIONS.clientsWrite), clients.update);
router.delete("/clients/:id", requirePermission(ADMIN_PERMISSIONS.clientsWrite), clients.remove);
router.post("/enquiries/:enquiryId/convert-client", requirePermission(ADMIN_PERMISSIONS.clientsWrite), createClientFromWonEnquiry);
router.get("/projects", requirePermission(ADMIN_PERMISSIONS.projectsRead), projects.list);
router.get("/projects/export.csv", requirePermission(ADMIN_PERMISSIONS.projectsRead), exportProjects);
router.post("/projects", requirePermission(ADMIN_PERMISSIONS.projectsWrite), projects.create);
router.get("/projects/:id", requirePermission(ADMIN_PERMISSIONS.projectsRead), projects.read);
router.post("/projects/:id/portal", requirePermission(ADMIN_PERMISSIONS.projectsWrite),
  requirePermission(ADMIN_PERMISSIONS.clientsRead),
  rateLimit({ scope: "portal-invite", windowMs: 900000, max: 20 }), invite);
router.delete("/projects/:id/portal", requirePermission(ADMIN_PERMISSIONS.projectsWrite), revoke);
router.patch("/projects/:id", requirePermission(ADMIN_PERMISSIONS.projectsWrite), projects.update);
router.delete("/projects/:id", requirePermission(ADMIN_PERMISSIONS.projectsWrite), projects.remove);
router.get("/team", requirePermission(ADMIN_PERMISSIONS.teamRead), team.list);
router.get("/team/export.csv", requirePermission(ADMIN_PERMISSIONS.teamRead), exportTeam);
router.post("/team", requirePermission(ADMIN_PERMISSIONS.teamWrite), team.create);
router.get("/team/:id", requirePermission(ADMIN_PERMISSIONS.teamRead), team.read);
router.patch("/team/:id", requirePermission(ADMIN_PERMISSIONS.teamWrite), team.update);
router.delete("/team/:id", requirePermission(ADMIN_PERMISSIONS.teamWrite), team.remove);
export default router;
