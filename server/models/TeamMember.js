import { Schema } from "mongoose";
import { workspaceConnection } from "../config/workspaceDb.js";

const teamMemberSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "", match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please provide a valid email"] },
  phone: { type: String, trim: true, maxlength: 40, default: "" },
  role: { type: String, trim: true, maxlength: 100, default: "" },
  designation: { type: String, trim: true, maxlength: 100, default: "" },
  department: { type: String, trim: true, maxlength: 100, default: "" },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  capacity: { type: Number, min: 1, max: 20, default: 3 },
  skills: { type: String, maxlength: 300, default: "" },
  notes: { type: String, maxlength: 2000, default: "" },
  profileImage: { type: String, maxlength: 500, default: "" },
  legacyId: { type: String, default: undefined, select: false },
}, { timestamps: true, strict: "throw" });
teamMemberSchema.pre("validate", function normalizeEmptyEmail() { if (!this.email) this.email = undefined; });
teamMemberSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { email: { $gt: "" } } });
teamMemberSchema.index({ legacyId: 1 }, { unique: true, sparse: true });
export default workspaceConnection.models.TeamMember || workspaceConnection.model("TeamMember", teamMemberSchema);
