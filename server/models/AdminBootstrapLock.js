import mongoose, { Schema } from "mongoose";

// One-time lock for the first Owner bootstrap. A document is created only when
// an operator explicitly runs the bootstrap CLI; it prevents repeat execution.
const adminBootstrapLockSchema = new Schema(
  {
    _id: { type: String, required: true },
    claimedAt: { type: Date, required: true },
    status: { type: String, enum: ["completed"], default: "completed" },
  },
  { versionKey: false },
);

export const ADMIN_BOOTSTRAP_LOCK_ID = "first-owner-bootstrap";

export default mongoose.models.AdminBootstrapLock ||
  mongoose.model("AdminBootstrapLock", adminBootstrapLockSchema);
