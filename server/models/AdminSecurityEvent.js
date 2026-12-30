import mongoose, { Schema } from "mongoose";

const adminSecurityEventSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    target: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    action: {
      type: String,
      required: true,
      enum: ["phone_enrolled", "phone_changed", "phone_recovery"],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

adminSecurityEventSchema.index({ target: 1, createdAt: -1 });

export default mongoose.models.AdminSecurityEvent ||
  mongoose.model("AdminSecurityEvent", adminSecurityEventSchema);
