import ApiError from "../utils/ApiError.js";
import { email, oneOf, text } from "./helpers.js";
import {
  ADMIN_ROLES,
  isTeamMemberAssignablePermission,
} from "../config/admin-permissions.js";

function invitationToken(value) {
  const token = text(value, { field: "Invitation token", required: true, max: 128 });
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    throw ApiError.badRequest("Invitation token is invalid");
  }
  return token;
}

export function validateInvitationTokenPayload(body = {}) {
  return { token: invitationToken(body.token ?? body.invitationToken) };
}

export function validateInvitationCreatePayload(body = {}) {
  const role = oneOf(body.role, ADMIN_ROLES, {
    field: "Role",
    fallback: "team_member",
  });

  let permissions = [];
  if (Object.prototype.hasOwnProperty.call(body, "permissions")) {
    if (!Array.isArray(body.permissions)) {
      throw ApiError.badRequest("Permissions must be a list");
    }
    if (role !== "team_member" && body.permissions.length > 0) {
      throw ApiError.badRequest("Permissions can only be assigned to team members");
    }
    if (role === "team_member") {
      for (const permission of body.permissions) {
        if (typeof permission !== "string" || !isTeamMemberAssignablePermission(permission)) {
          throw ApiError.badRequest("One or more permissions cannot be assigned to a team member");
        }
      }
      permissions = Array.from(new Set(body.permissions));
    }
  }

  return {
    email: email(body.email),
    role,
    permissions,
  };
}

export function validateLoginPayload(body = {}) {
  const emailAddress = email(body.email);

  if (typeof body.password !== "string" || body.password.length === 0) {
    throw ApiError.badRequest("Password is required");
  }

  if (body.password.length > 128) {
    throw ApiError.badRequest("Password is too long");
  }

  return {
    email: emailAddress,
    password: body.password,
  };
}

export function validateSignupOtpPayload(body = {}) {
  const emailAddress = email(body.email);
  return { email: emailAddress, invitationToken: invitationToken(body.invitationToken) };
}

export function validateRegistrationPayload(body = {}) {
  if (Object.prototype.hasOwnProperty.call(body, "role")) {
    throw ApiError.badRequest("Role is assigned by the server");
  }
  if (Object.prototype.hasOwnProperty.call(body, "permissions")) {
    throw ApiError.badRequest("Permissions are assigned by the server");
  }

  const password = body.password;
  if (typeof password !== "string" || password.length < 12) {
    throw ApiError.badRequest("Password must be at least 12 characters");
  }
  if (password.length > 128) {
    throw ApiError.badRequest("Password cannot exceed 128 characters");
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw ApiError.badRequest(
      "Password must include lowercase, uppercase, and numeric characters",
    );
  }

  const otp = text(body.otp, { field: "Email verification code", required: true, max: 6 });
  if (!/^\d{6}$/.test(otp)) {
    throw ApiError.badRequest("Enter the 6-digit email verification code");
  }

  return {
    name: text(body.name, { field: "Full name", required: true, max: 100 }),
    email: email(body.email),
    password,
    otp,
    invitationToken: invitationToken(body.invitationToken),
  };
}

export function validateProfileUpdate(body = {}) {
  return {
    name: text(body.name, { field: "Name", required: true, max: 100 }),
  };
}
