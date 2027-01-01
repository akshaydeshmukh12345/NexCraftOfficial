import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
  contentType: { type: String, required: true },
  bytes: { type: Buffer, required: true },
}, { timestamps: true });

export default mongoose.model("InsightImage", imageSchema);
