import { Schema } from "mongoose";
import { workspaceConnection } from "../config/workspaceDb.js";

const clientSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  company: { type: String, trim: true, maxlength: 150, default: "" },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "", match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please provide a valid email"] },
  phone: { type: String, trim: true, maxlength: 40, default: "" },
  website: { type: String, trim: true, maxlength: 300, default: "" },
  industry: { type: String, trim: true, maxlength: 100, default: "" },
  location: { type: String, trim: true, maxlength: 120, default: "" },
  status: { type: String, enum: ["prospect", "active", "past"], default: "prospect" },
  ownerId: { type: String, default: "" },
  enquiryId: { type: Schema.Types.ObjectId, ref: "Enquiry", default: null },
  since: { type: String, default: "", validate: { validator: (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), message: "Client since must be a valid YYYY-MM-DD date" } },
  notes: { type: String, maxlength: 2000, default: "" },
  communications: { type: [Schema.Types.Mixed], default: [] },
  legacyId: { type: String, default: undefined, select: false },
}, { timestamps: true, strict: "throw" });
clientSchema.path("since").validate((value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, "Client since must be a valid YYYY-MM-DD date");
clientSchema.pre("validate", function normalizeEmptyEmail() { if (!this.email) this.email = undefined; });
clientSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { email: { $gt: "" } } });
clientSchema.index({ status: 1, createdAt: -1 });
clientSchema.index({ legacyId: 1 }, { unique: true, sparse: true });
export default workspaceConnection.models.Client || workspaceConnection.model("Client", clientSchema);
