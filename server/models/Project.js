import { Schema } from "mongoose";
import { workspaceConnection } from "../config/workspaceDb.js";

const projectSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  client: { type: String, trim: true, maxlength: 150, default: "" },
  clientId: { type: String, default: "" },
  enquiryId: { type: Schema.Types.ObjectId, ref: "Enquiry", default: null },
  service: { type: String, trim: true, maxlength: 120, default: "" },
  stage: { type: String, enum: ["discovery", "proposal", "design", "development", "review", "launch", "support"], default: "discovery" },
  status: { type: String, enum: ["active", "archived", "complete", "on_hold"], default: "active" },
  priority: { type: String, enum: ["low", "normal", "high", "urgent"], default: "normal" },
  budget: { type: String, maxlength: 100, default: "" },
  approvedQuotationId: { type: Schema.Types.ObjectId, ref: "Quotation", default: null },
  startDate: { type: String, default: "" },
  dueDate: { type: String, default: "" },
  description: { type: String, maxlength: 4000, default: "" },
  scope: { type: String, maxlength: 4000, default: "" },
  ownerId: { type: String, default: "" },
  teamIds: { type: [String], default: [] },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  milestones: { type: [Schema.Types.Mixed], default: [] },
  tasks: { type: [Schema.Types.Mixed], default: [] },
  deliverables: { type: [Schema.Types.Mixed], default: [] },
  files: { type: [Schema.Types.Mixed], default: [] },
  approvals: { type: [Schema.Types.Mixed], default: [] },
  feedback: { type: [Schema.Types.Mixed], default: [] },
  activity: { type: [Schema.Types.Mixed], default: [] },
  notes: { type: String, maxlength: 4000, default: "" },
  archived: { type: Boolean, default: false },
  legacyId: { type: String, default: undefined, select: false },
}, { timestamps: true, strict: "throw" });
for (const dateField of ["startDate", "dueDate"]) {
  projectSchema.path(dateField).validate((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, `${dateField} must be a valid YYYY-MM-DD date`);
}
projectSchema.pre("validate", function validateDateOrder() {
  if (this.startDate && this.dueDate && this.dueDate < this.startDate) this.invalidate("dueDate", "Expected completion must be on or after the start date");
});
projectSchema.index({ clientId:  1, createdAt: -1 });
projectSchema.index({ stage: 1, updatedAt: -1 });
projectSchema.index({ legacyId: 1 }, { unique: true, sparse: true });
export default workspaceConnection.models.Project || workspaceConnection.model("Project", projectSchema);
