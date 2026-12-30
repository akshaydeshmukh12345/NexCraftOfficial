import { Schema } from "mongoose";
import { workspaceConnection } from "../config/workspaceDb.js";

const adminActivitySchema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
  action: { type: String, enum: ["created", "updated", "archived", "deleted", "enquiry_converted"], required: true },
  entityType: { type: String, enum: ["client", "project", "team_member"], required: true },
  entityId: { type: String, required: true, maxlength: 80 },
  summary: { type: String, required: true, maxlength: 240 },
}, { timestamps: { createdAt: true, updatedAt: false } });
adminActivitySchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
adminActivitySchema.index({ actor: 1, createdAt: -1 });
adminActivitySchema.index({ createdAt: -1 });
export default workspaceConnection.models.AdminActivity || workspaceConnection.model("AdminActivity", adminActivitySchema);
