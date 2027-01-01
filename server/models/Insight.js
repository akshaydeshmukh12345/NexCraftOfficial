import mongoose, { Schema } from "mongoose";

const insightSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    content: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    author: {
      type: String,
      trim: true,
      default: "NexCraft",
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },

    tags: {
      type: [String],
      default: [],
    },

    readTime: {
      type: Number,
      default: 1,
      min: 1,
    },

    featured: {
      type: Boolean,
      default: false,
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
    optimisticConcurrency: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

insightSchema.index({ category: 1, isPublished: 1 });
insightSchema.index({ isPublished: 1, publishedAt: -1 });

const Insight = mongoose.model("Insight", insightSchema);

export default Insight;
