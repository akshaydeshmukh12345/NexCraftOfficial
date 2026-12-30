import mongoose, { Schema } from "mongoose";

const privacySectionSchema = new Schema(
  {
    heading: {
      type: String,
      required: [true, "Section heading is required"],
      trim: true,
      maxlength: [180, "Section heading cannot exceed 180 characters"],
    },
    body: {
      type: String,
      required: [true, "Section body is required"],
      trim: true,
      maxlength: [20000, "Section body cannot exceed 20000 characters"],
    },
  },
  { _id: false },
);

// Singleton-style document identified by `key: "privacy"`, so the public page
// and the admin editor always read and write the same legal record.
const privacyPolicySchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "privacy",
      immutable: true,
    },
    kicker: {
      type: String,
      trim: true,
      maxlength: [80, "Kicker cannot exceed 80 characters"],
      default: "NEXCRAFT STUDIO / LEGAL",
    },
    title: {
      type: String,
      required: [true, "Page title is required"],
      trim: true,
      maxlength: [160, "Page title cannot exceed 160 characters"],
      default: "Privacy Policy",
    },
    intro: {
      type: String,
      trim: true,
      maxlength: [8000, "Intro cannot exceed 8000 characters"],
      default: "",
    },
    lastUpdated: {
      type: String,
      trim: true,
      maxlength: [80, "Last updated label cannot exceed 80 characters"],
      default: "",
    },
    sections: {
      type: [privacySectionSchema],
      default: [],
    },
    contactTitle: {
      type: String,
      trim: true,
      maxlength: [160, "Contact heading cannot exceed 160 characters"],
      default: "",
    },
    contactBody: {
      type: String,
      trim: true,
      maxlength: [8000, "Contact details cannot exceed 8000 characters"],
      default: "",
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [200, "Contact email cannot exceed 200 characters"],
      default: "",
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

privacyPolicySchema.index({ isPublished: 1 });

export const PrivacyPolicy = mongoose.model("PrivacyPolicy", privacyPolicySchema);
export default PrivacyPolicy;
