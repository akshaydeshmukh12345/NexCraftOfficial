import { canPublish } from "./admin.content.controller.js";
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

// Bind the document key at route registration. Request bodies cannot switch pages.
function policyHandlers(key, title) {
  const getPublic = asyncHandler(async (req, res) => {
    const doc = await PrivacyPolicy.findOne({ key, isPublished: true }).lean();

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

  const getAdmin = asyncHandler(async (req, res) => {
    const doc = await PrivacyPolicy.findOne({ key }).lean();

    res.status(200).json({
      success: true,
      data: doc ? { ...doc, exists: true } : { ...DEFAULT_PRIVACY_POLICY, key, title, exists: false },
    });
  });

  const updateAdmin = asyncHandler(async (req, res) => {
    const payload = validatePrivacyPolicyUpdate(req.body);
    const existing = await PrivacyPolicy.findOne({ key }).select("publishedAt isPublished").lean();

    if (!canPublish(req) && (payload.isPublished || existing?.isPublished)) {
      return res.status(403).json({ success: false, message: "Publishing permission required." });
    }

    const publishedAt = payload.isPublished
      ? existing?.isPublished && existing.publishedAt
        ? existing.publishedAt
        : new Date()
      : null;

    const saved = await PrivacyPolicy.findOneAndUpdate(
      { key, ...(!canPublish(req) && { isPublished: false }) },
      {
        $set: {
          ...payload,
          publishedAt,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    res.status(200).json({
      success: true,
      data: { ...saved, exists: true },
      message: payload.isPublished
        ? title + " published."
        : title + " draft saved.",
    });
  });

  return { getPublic, getAdmin, updateAdmin };
}

export const privacy = policyHandlers(POLICY_KEY, DEFAULT_PRIVACY_POLICY.title);
export const terms = policyHandlers("terms", "Terms & Conditions");
