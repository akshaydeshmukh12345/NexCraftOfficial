import test from "node:test";
import assert from "node:assert/strict";

import app from "../app.js";
import adminAuthRoutes from "../routes/admin.auth.routes.js";
import adminAccountsRoutes from "../routes/admin.accounts.routes.js";
import { validateRegistrationPayload } from "../validators/auth.validator.js";
import { validateContactPayload } from "../validators/contact.validator.js";
import { validateEnquiryPayload } from "../validators/enquiry.validator.js";
import { createProtect } from "../middleware/auth.middleware.js";

test("registration validation requires the email OTP and invitation token without mobile or SMS proof", () => {
  const invitationToken = "b".repeat(64);
  const payload = validateRegistrationPayload({
    name: "Admin", email: "admin@example.com",
    password: "StrongPassword123", otp: "123456", invitationToken,
  });
  assert.equal(payload.email, "admin@example.com");
  assert.equal(payload.otp, "123456");
  assert.equal(payload.invitationToken, invitationToken);
  assert.equal("phone" in payload, false);
  assert.equal("smsOtp" in payload, false);
  assert.equal("smsChallengeId" in payload, false);
  assert.throws(() => validateRegistrationPayload({
    name: "Admin", email: "admin@example.com",
    password: "StrongPassword123",
  }), /Email verification code is required/);
  assert.throws(() => validateRegistrationPayload({
    name: "Admin", email: "admin@example.com",
    password: "StrongPassword123", otp: "123456",
  }), /Invitation token is required/);
  assert.throws(() => validateRegistrationPayload({
    name: "Admin", email: "admin@example.com",
    password: "StrongPassword123", otp: "123456", invitationToken: "short",
  }), /Invitation token is invalid/);
});

test("restricted phone-enrollment credentials cannot pass normal admin auth", async () => {
  const result = await new Promise((resolve) => {
    const middleware = createProtect({
      AdminModel: { findById: () => ({ select: async () => ({ _id: "admin-1", role: "superadmin", status: "active" }) }) },
      verifyToken: () => ({ id: "admin-1", purpose: "phone_enrollment" }),
    });
    const res = { statusCode: 200, status(code) { this.statusCode = code; return this; } };
    middleware({ headers: { authorization: "Bearer restricted" } }, res, (error) => resolve({ error, res }));
  });
  assert.equal(result.res.statusCode, 401);
  assert.match(result.error.message, /purpose is restricted/);
});

test("contact and enquiry validators preserve legitimate business phone fields", () => {
  const contact = validateContactPayload({
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+14155552671",
    subject: "Project inquiry",
    message: "Interested in a website build.",
  });
  assert.equal(contact.phone, "+14155552671");

  const enquiry = validateEnquiryPayload({
    clientName: "Jane Doe",
    email: "jane@example.com",
    phone: "+14155552671",
    projectDescription: "Need a brand refresh and web app.",
    privacyConsent: true,
  });
  assert.equal(enquiry.phone, "+14155552671");
});

test("removed SMS and phone-enrollment routes are absent and email password reset validates email", async () => {
  const authPaths = adminAuthRoutes.stack
    .filter((layer) => layer.route)
    .map((layer) => layer.route.path);
  const accountPaths = adminAccountsRoutes.stack
    .filter((layer) => layer.route)
    .map((layer) => layer.route.path);

  for (const removed of [
    "/login/verify-otp",
    "/enrollment/email-otp",
    "/enrollment/sms-otp",
    "/enrollment/complete",
    "/phone/change/old-otp",
    "/phone/change/new-otp",
    "/phone/change/complete",
  ]) {
    assert.equal(authPaths.includes(removed), false, `Removed route ${removed} still mounted`);
  }
  assert.equal(accountPaths.includes("/:id/phone/recovery"), false);

  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const badResetRes = await fetch(`${baseUrl}/api/admin/auth/forgot-password/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "not-an-email" }),
    });
    assert.equal(badResetRes.status, 400);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
