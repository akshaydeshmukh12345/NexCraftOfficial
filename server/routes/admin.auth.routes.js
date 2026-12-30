import express from "express";
import {
  login,
  getMe,
  logout,
  registerWithEmailVerification,
  sendSignupVerificationCode,
  validateInvitationToken,
  requestPasswordReset,
  resetPasswordWithOtp,
} from "../controllers/admin.auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { rateLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

// Public: Admin login
router.route("/login").post(login);
router.route("/forgot-password/request").post(
  rateLimit({ scope: "admin-forgot-password-request", windowMs: 15 * 60 * 1000, max: 5 }),
  requestPasswordReset,
);
router.route("/forgot-password/reset").post(
  rateLimit({ scope: "admin-forgot-password-reset", windowMs: 15 * 60 * 1000, max: 10 }),
  resetPasswordWithOtp,
);

// Public invitation validation (token is single-use and short-lived).
router.route("/invitation/validate").post(
  rateLimit({ scope: "admin-invitation-validate", windowMs: 15 * 60 * 1000, max: 20 }),
  validateInvitationToken,
);

// Invitation-gated registration endpoints; each is throttled independently by IP.
router.route("/signup-otp").post(
  rateLimit({
    scope: "admin-signup-otp",
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: "Too many verification code requests. Try again later.",
  }),
  sendSignupVerificationCode,
);

router.route("/register").post(
  rateLimit({
    scope: "admin-register",
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many registration attempts. Try again later.",
  }),
  registerWithEmailVerification,
);

// Private: Get current admin profile
router.route("/me").get(protect, getMe);

// Private: Admin logout
router.route("/logout").post(protect, logout);

export default router;
