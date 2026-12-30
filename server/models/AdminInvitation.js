import mongoose, { Schema } from "mongoose";

import { ADMIN_ROLES, ADMIN_PERMISSIONS } from "../config/admin-permissions.js";

const adminInvitationSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please provide a valid email"],
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      default: "team_member",
    },
    permissions: {
      type: [{ type: String, enum: Object.values(ADMIN_PERMISSIONS) }],
      default: [],
    },
    tokenHash: { type: String, required: true, unique: true, select: false },
    expiresAt: { type: Date, required: true, index: true },
    usedAt: { type: Date, default: null },
    acceptedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    revokedAt: { type: Date, default: null },
    revokedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    claimId: { type: String, select: false },
  },
  { timestamps: true },
);

adminInvitationSchema.index({ email: 1, createdAt: -1 });
adminInvitationSchema.index({ expiresAt: 1, usedAt: 1, revokedAt: 1 });

export default mongoose.models.AdminInvitation ||
  mongoose.model("AdminInvitation", adminInvitationSchema);
