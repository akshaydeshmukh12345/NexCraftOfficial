import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";
import AdminInvitation from "../models/AdminInvitation.js";
import SignupOtp from "../models/SignupOtp.js";
import AdminSecurityEvent from "../models/AdminSecurityEvent.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import {
  validateLoginPayload,
  validateRegistrationPayload,
  validateSignupOtpPayload,
  validateInvitationTokenPayload,
} from "../validators/auth.validator.js";
import { sendSignupOtpEmail, verifyEmailTransport } from "../services/email.service.js";
import { registerWithVerifiedOtp, sendSignupOtp, verifyAndConsumeEnrollmentOtp } from "../services/signup.service.js";
import { checkRateLimit, resetRateLimit } from "../middleware/rateLimit.middleware.js";
import { effectiveAccountStatus, sanitizeAssignedPermissions } from "../config/admin-permissions.js";
import { loginSecondFactor } from "../services/admin-mfa.service.js";
import {
  claimInvitation,
  finalizeInvitationClaim,
  releaseInvitationClaim,
  validateInvitation,
} from "../services/admin-invitation.service.js";
import {
  clearFailedLogins,
  isLoginLocked,
  loginLockRetryAfterSeconds,
  registerFailedLogin,
} from "../services/admin-login-guard.js";

const LOGIN_LIMIT = { scope: "admin-login", windowMs: 15 * 60 * 1000, max: 5 };

function issueAccessToken(adminUser) {
  return jwt.sign(
    {
      id: adminUser._id,
      role: adminUser.role,
      sessionVersion: Number(adminUser.sessionVersion || 0),
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
}

function sessionResponseData(adminUser) {
  return {
    token: issueAccessToken(adminUser),
    admin: {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      permissions: Array.isArray(adminUser.permissions) ? adminUser.permissions : [],
      status: effectiveAccountStatus(adminUser),
    },
  };
}

function blockedAccountPayload(status) {
  if (status === "pending") {
    return {
      code: "ACCOUNT_PENDING",
      message: "Your account is awaiting owner approval.",
    };
  }
  if (status === "suspended") {
    return {
      code: "ACCOUNT_SUSPENDED",
      message: "This account is suspended. Please contact an owner.",
    };
  }
  if (status === "revoked") {
    return {
      code: "ACCOUNT_REVOKED",
      message: "This account access has been revoked. Please contact an owner.",
    };
  }
  return {
    code: "ACCOUNT_DISABLED",
    message: "This account is disabled or inactive. Please contact an owner.",
  };
}

export const validateInvitationToken = asyncHandler(async (req, res) => {
  const { token } = validateInvitationTokenPayload(req.body);
  const invitation = await validateInvitation({
    InvitationModel: AdminInvitation,
    token,
    now: new Date(),
  });
  res.status(200).json({
    success: true,
    data: {
      email: invitation.email,
      role: invitation.role,
      permissions: sanitizeAssignedPermissions(invitation.role, invitation.permissions),
      expiresAt: invitation.expiresAt,
    },
    message: "Invitation is valid.",
  });
});

// Invitation-gated registration initiation. Existing email OTP mechanics are unchanged.
export const sendSignupVerificationCode = asyncHandler(async (req, res) => {
  const { email, invitationToken } = validateSignupOtpPayload(req.body);
  // Check delivery configuration before touching the database so a missing
  // SMTP setup always reports an actionable error (and never triggers an
  // invitation lookup or OTP write).
  const emailStatus = await verifyEmailTransport();
  if (!emailStatus.configured || !emailStatus.verified) {
    return res.status(503).json({ success: false, message: emailStatus.message });
  }
  await validateInvitation({
    InvitationModel: AdminInvitation,
    token: invitationToken,
    email,
    now: new Date(),
  });
  const result = await sendSignupOtp({ OtpModel: SignupOtp, email, sendEmail: sendSignupOtpEmail });
  res.status(200).json({
    success: true,
    data: { expiresAt: result.expiresAt, resendAfter: result.resendAfter },
    message: result.message,
  });
});

export const registerWithEmailVerification = asyncHandler(async (req, res) => {
  const payload = validateRegistrationPayload(req.body);
  const now = new Date();
  const invitation = await validateInvitation({
    InvitationModel: AdminInvitation,
    token: payload.invitationToken,
    email: payload.email,
    now,
  });

  let invitationClaim = null;
  const adminUser = await registerWithVerifiedOtp({
    OtpModel: SignupOtp,
    AdminModel: Admin,
    name: payload.name,
    email: payload.email,
    password: payload.password,
    otp: payload.otp,
    role: invitation.role,
    permissions: sanitizeAssignedPermissions(invitation.role, invitation.permissions),
    claimInvitation: async () => {
      invitationClaim = await claimInvitation({
        InvitationModel: AdminInvitation,
        token: payload.invitationToken,
        email: payload.email,
        now: new Date(),
      });
      return invitationClaim;
    },
    finalizeInvitation: async (createdAdmin, claim) => {
      await finalizeInvitationClaim({
        InvitationModel: AdminInvitation,
        invitationId: claim.claimed._id,
        claimId: claim.claimId,
        acceptedBy: createdAdmin._id,
        now: new Date(),
      });
    },
    releaseInvitation: async (claim) => {
      await releaseInvitationClaim({
        InvitationModel: AdminInvitation,
        invitationId: claim.claimed._id,
        claimId: claim.claimId,
      });
    },
  });

  res.status(201).json({
    success: true,
    data: {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      status: effectiveAccountStatus(adminUser),
    },
    message: "Account created. It will be available after owner approval.",
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLoginPayload(req.body);
  const attempt = checkRateLimit(req, { ...LOGIN_LIMIT, extra: email });
  if (!attempt.allowed) {
    res.setHeader("Retry-After", String(attempt.retryAfter || 60));
    res.status(429);
    throw new Error("Too many sign-in attempts. Please try again in a few minutes.");
  }

  const now = new Date();
  const adminUser = await Admin.findOne({ email }).select(
    "+password +sessionVersion +failedLoginAttempts +loginLockedUntil",
  );

  if (adminUser && isLoginLocked(adminUser, now)) {
    res.setHeader("Retry-After", String(loginLockRetryAfterSeconds(adminUser, now)));
    throw ApiError.tooManyRequests("Too many failed sign-in attempts. Please try again later.");
  }

  const passwordMatches = adminUser ? await adminUser.comparePassword(password) : false;
  if (!adminUser || !passwordMatches) {
    if (adminUser) {
      await registerFailedLogin({
        AdminModel: Admin,
        accountId: adminUser._id,
        currentAttempts: adminUser.failedLoginAttempts,
        now,
      });
    }
    res.status(401);
    throw new Error("Invalid credentials");
  }

  if (Number(adminUser.failedLoginAttempts || 0) > 0 || adminUser.loginLockedUntil) {
    await clearFailedLogins({ AdminModel: Admin, accountId: adminUser._id });
  }

  const status = effectiveAccountStatus(adminUser);
  const factor = loginSecondFactor(adminUser);
  if (factor.kind === "blocked") {
    const blocked = blockedAccountPayload(status);
    return res.status(403).json({
      success: false,
      code: blocked.code,
      message: blocked.message,
    });
  }

  resetRateLimit(req, { ...LOGIN_LIMIT, extra: email });
  res.status(200).json({
    success: true,
    data: sessionResponseData(adminUser),
    message: "Login successful",
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const raw = req.admin.toObject ? req.admin.toObject() : req.admin;
  const {
    sessionVersion,
    failedLoginAttempts,
    loginLockedUntil,
    ...profile
  } = raw;
  res.status(200).json({
    success: true,
    data: {
      ...profile,
      permissions: Array.isArray(profile.permissions) ? profile.permissions : [],
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await Admin.updateOne(
    { _id: req.admin._id },
    { $inc: { sessionVersion: 1 } },
  );
  res.status(200).json({ success: true, data: {}, message: "Logout successful" });
});


// Public: request a 6-digit email OTP to reset an admin password.
export const requestPasswordReset = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw ApiError.badRequest("Please enter a valid email address.");
  }

  let devOtp = null;
  const adminUser = await Admin.findOne({ email }).select("_id email status");
  if (adminUser && effectiveAccountStatus(adminUser) === "active") {
    await sendSignupOtp({
      OtpModel: SignupOtp,
      email,
      sendEmail: async (payload) => {
        const result = await sendSignupOtpEmail(payload);
        if (result.sent) {
          return result;
        }
        if (process.env.NODE_ENV === "production") {
          return result;
        }
        devOtp = payload.otp;
        console.warn(`[DEV] SMTP unavailable; password reset OTP for ${payload.email}: ${payload.otp}`);
        return { sent: true };
      },
    });
  }

  res.status(200).json({
    success: true,
    data: { sent: true, ...(devOtp ? { devOtp } : {}) },
    message: devOtp
      ? `SMTP is not configured locally. Use dev verification code: ${devOtp}`
      : "If an active admin account exists for that email, a verification code has been sent.",
  });
});

// Public: verify the email OTP and set a new password.
export const resetPasswordWithOtp = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const otp = String(req.body?.otp || "").trim();
  const newPassword = String(req.body?.password || "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw ApiError.badRequest("Please enter a valid email address.");
  }
  if (!/^\d{6}$/.test(otp)) {
    throw ApiError.badRequest("Enter the 6-digit verification code.");
  }
  if (newPassword.length < 8) {
    throw ApiError.badRequest("Password must be at least 8 characters.");
  }

  const adminUser = await Admin.findOne({ email }).select("+password status");
  if (!adminUser || (adminUser.status && adminUser.status !== "active")) {
    throw ApiError.badRequest("Unable to reset password for this account.");
  }

  await verifyAndConsumeEnrollmentOtp({
    OtpModel: SignupOtp,
    email,
    otp,
  });

  adminUser.password = newPassword;
  adminUser.failedLoginAttempts = 0;
  adminUser.loginLockedUntil = null;
  adminUser.sessionVersion = Number(adminUser.sessionVersion || 0) + 1;
  await adminUser.save();

  resetRateLimit(req, { ...LOGIN_LIMIT, extra: email });

  res.status(200).json({
    success: true,
    data: {},
    message: "Password updated. You can now sign in with your new password.",
  });
});
