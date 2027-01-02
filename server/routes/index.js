import { signIn, readProject, signOut } from "../controllers/portal.controller.js";
import { rateLimit } from "../middleware/rateLimit.middleware.js";
/**
 * API route aggregator.
 *
 * Imports all feature-based route modules and mounts them under /api.
 * Public routes (enquiries, contact, services, portfolio, testimonials,
 * faqs, privacy-policy, terms) are mounted without auth. Admin routes
 * (/admin/*) are mounted with auth middleware applied in their respective
 * route files.
 *
 * @type {import("express").Router}
 */
import { Router } from "express";
import mongoose from "mongoose";

import enquiryRoutes from "./enquiry.routes.js";
import contactRoutes from "./contact.routes.js";
import serviceRoutes from "./service.routes.js";
import portfolioRoutes from "./portfolio.routes.js";
import testimonialRoutes from "./testimonial.routes.js";
import faqRoutes from "./faq.routes.js";
import privacyRoutes, { termsRoutes } from "./privacy.routes.js";
import adminAuthRoutes from "./admin.auth.routes.js";
import adminDashboardRoutes from "./admin.dashboard.routes.js";
import adminContentRoutes from "./admin.content.routes.js";
import adminAccountsRoutes from "./admin.accounts.routes.js";
import adminInvitationsRoutes from "./admin.invitations.routes.js";
import adminWorkspaceRoutes from "./admin.workspace.routes.js";
import adminPrivacyRoutes, { adminTermsRoutes } from "./admin.privacy.routes.js";
import newsletterRoutes from "./newsletter.routes.js";
import insightRoutes from "./insight.routes.js";

const router = Router();

// Health check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    uptime: Math.floor(process.uptime()),
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date(),
  });
});

router.use("/portal", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
router.post("/portal/login", rateLimit({ scope: "portal-login", windowMs: 900000, max: 15 }), signIn);
router.get("/portal/project", readProject);
router.post("/portal/logout", signOut);

router.use("/enquiries", enquiryRoutes);
router.use("/contact", contactRoutes);
router.use("/services", serviceRoutes);
router.use("/portfolio", portfolioRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/faqs", faqRoutes);
router.use("/privacy-policy", privacyRoutes);
router.use("/terms", termsRoutes);
router.use("/admin/auth", adminAuthRoutes);
router.use("/admin/dashboard", adminDashboardRoutes);
router.use("/admin/accounts", adminAccountsRoutes);
router.use("/admin/invitations", adminInvitationsRoutes);
router.use("/admin/workspace", adminWorkspaceRoutes);
router.use("/admin/privacy-policy", adminPrivacyRoutes);
router.use("/admin/terms", adminTermsRoutes);
router.use("/admin", adminContentRoutes);
router.use("/newsletter", newsletterRoutes);
router.use("/insights", insightRoutes);

export default router;
