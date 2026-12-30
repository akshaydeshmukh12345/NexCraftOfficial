import PrivacyPolicy from "../models/PrivacyPolicy.js";
import asyncHandler from "../utils/asyncHandler.js";
import { validatePrivacyPolicyUpdate } from "../validators/content.validator.js";

const POLICY_KEY = "privacy";

export const DEFAULT_PRIVACY_POLICY = Object.freeze({
  key: POLICY_KEY,
  kicker: "NEXCRAFT STUDIO / LEGAL",
  title: "Privacy Policy",
  intro: "",
  lastUpdated: "",
  sections: [],
  contactTitle: "",
  contactBody: "",
  contactEmail: "",
  isPublished: false,
  publishedAt: null,
});

function publicPolicy(doc) {
  return {
    key: doc.key,
    kicker: doc.kicker,
    title: doc.title,
    intro: doc.intro,
    lastUpdated: doc.lastUpdated,
    sections: doc.sections || [],
    contactTitle: doc.contactTitle,
    contactBody: doc.contactBody,
    contactEmail: doc.contactEmail,
    isPublished: true,
    publishedAt: doc.publishedAt,
    updatedAt: doc.updatedAt,
  };
}

// @desc    Get the published privacy policy
// @route   GET /api/privacy-policy
// @access  Public
export const getPublicPrivacyPolicy = asyncHandler(async (req, res) => {
  const doc = await PrivacyPolicy.findOne({ key: POLICY_KEY }).lean();

  if (!doc || !doc.isPublished) {
    res.status(200).json({
      success: true,
      data: { published: false },
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: { published: true, ...publicPolicy(doc) },
  });
});

// @desc    Get the privacy policy editor record (including unpublished drafts)
// @route   GET /api/admin/privacy-policy
// @access  Private (Admin)
export const getAdminPrivacyPolicy = asyncHandler(async (req, res) => {
  const doc = await PrivacyPolicy.findOne({ key: POLICY_KEY }).lean();

  res.status(200).json({
    success: true,
    data: doc ? { ...doc, exists: true } : { ...DEFAULT_PRIVACY_POLICY, exists: false },
  });
});

// @desc    Create or update the privacy policy
// @route   PUT /api/admin/privacy-policy
// @access  Private (Admin)
export const updateAdminPrivacyPolicy = asyncHandler(async (req, res) => {
  const payload = validatePrivacyPolicyUpdate(req.body);
  const existing = await PrivacyPolicy.findOne({ key: POLICY_KEY }).select("publishedAt isPublished").lean();

  const publishedAt = payload.isPublished
    ? existing?.isPublished && existing.publishedAt
      ? existing.publishedAt
      : new Date()
    : null;

  const saved = await PrivacyPolicy.findOneAndUpdate(
    { key: POLICY_KEY },
    {
      $set: {
        ...payload,
        publishedAt,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  res.status(200).json({
    success: true,
    data: { ...saved, exists: true },
    message: payload.isPublished
      ? "Privacy Policy published."
      : "Privacy Policy draft saved.",
  });
});
