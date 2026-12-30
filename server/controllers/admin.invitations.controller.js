import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import AdminInvitation from "../models/AdminInvitation.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { effectiveAccountStatus } from "../config/admin-permissions.js";
import { validateInvitationCreatePayload } from "../validators/auth.validator.js";
import { sendAdminInvitationEmail } from "../services/email.service.js";
import {
  createInvitationRecord,
  invitationResponse,
  resendInvitationRecord,
  revokeInvitationRecord,
} from "../services/admin-invitation.service.js";

function assertOwner(req) {
  if (
    !req.admin ||
    req.admin.role !== "superadmin" ||
    effectiveAccountStatus(req.admin) !== "active"
  ) {
    throw ApiError.forbidden("Owner access is required");
  }
}

export function createInvitationHandlers({
  InvitationModel = AdminInvitation,
  AdminModel = Admin,
  sendInvitationEmail = sendAdminInvitationEmail,
  now = () => new Date(),
} = {}) {
  const listInvitations = asyncHandler(async (req, res) => {
    assertOwner(req);
    const records = await InvitationModel.find({})
      .select("email role permissions expiresAt usedAt acceptedBy revokedAt createdAt")
      .sort({ createdAt: -1, _id: -1 });
    const current = now();
    res.status(200).json({
      success: true,
      count: records.length,
      data: records.map((record) => invitationResponse(record, current)),
    });
  });

  const createInvitation = asyncHandler(async (req, res) => {
    assertOwner(req);
    const payload = validateInvitationCreatePayload(req.body);
    const current = now();
    const { invitation, token, expiresAt } = await createInvitationRecord({
      InvitationModel,
      AdminModel,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions,
      invitedBy: req.admin._id,
      now: current,
    });

    let emailDelivery = { sent: false };
    if (typeof sendInvitationEmail === "function") {
      try {
        emailDelivery = await sendInvitationEmail({
          email: payload.email,
          token,
          role: payload.role,
          expiresAt,
        });
      } catch {
        emailDelivery = { sent: false };
      }
    }

    res.status(201).json({
      success: true,
      data: {
        ...invitationResponse(invitation, current),
        invitationToken: token,
        emailSent: Boolean(emailDelivery?.sent),
      },
      message: emailDelivery?.sent
        ? "Invitation created and emailed. The token is shown once here as a backup."
        : "Invitation created. Share the single-use token with the invited email address.",
    });
  });

  const resendInvitation = asyncHandler(async (req, res) => {
    assertOwner(req);
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw ApiError.badRequest("Invalid invitation id");
    }
    const current = now();
    const { invitation, token, expiresAt } = await resendInvitationRecord({
      InvitationModel,
      invitationId: req.params.id,
      now: current,
    });

    let emailDelivery = { sent: false };
    if (typeof sendInvitationEmail === "function") {
      try {
        emailDelivery = await sendInvitationEmail({
          email: invitation.email,
          token,
          role: invitation.role,
          expiresAt,
        });
      } catch {
        emailDelivery = { sent: false };
      }
    }

    res.status(200).json({
      success: true,
      data: {
        ...invitationResponse(invitation, current),
        invitationToken: token,
        emailSent: Boolean(emailDelivery?.sent),
      },
      message: emailDelivery?.sent
        ? "Invitation resent and emailed. A new token is shown once here as a backup."
        : "Invitation resent. Share the new single-use token with the invited email address.",
    });
  });

  const revokeInvitation = asyncHandler(async (req, res) => {
    assertOwner(req);
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw ApiError.badRequest("Invalid invitation id");
    }
    const current = now();
    const updated = await revokeInvitationRecord({
      InvitationModel,
      invitationId: req.params.id,
      revokedBy: req.admin._id,
      now: current,
    });
    res.status(200).json({
      success: true,
      data: invitationResponse(updated, current),
      message: "Invitation revoked.",
    });
  });

  return { listInvitations, createInvitation, resendInvitation, revokeInvitation };
}

const handlers = createInvitationHandlers();
export const listInvitations = handlers.listInvitations;
export const createInvitation = handlers.createInvitation;
export const resendInvitation = handlers.resendInvitation;
export const revokeInvitation = handlers.revokeInvitation;
