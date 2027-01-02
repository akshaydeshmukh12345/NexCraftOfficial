import mongoose from "mongoose";

import sanitizeHtml from "sanitize-html";
import ApiError from "../utils/ApiError.js";
import { text } from "../validators/helpers.js";
import { ADMIN_PERMISSIONS, hasAdminPermission } from "../config/admin-permissions.js";
import Insight from "../models/Insight.js";
import InsightImage from "../models/InsightImage.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildCaseInsensitiveSearch, escapeRegex, safeString } from "../utils/query.js";
import { getPagination, paginationFields } from "../utils/pagination.js";

export const uploadInsightImage = asyncHandler(async (req, res) => {
  const bytes = req.file?.buffer;
  const signatures = {
    "image/jpeg": "ffd8ff",
    "image/png": "89504e470d0a1a0a0000000d49484452",
    "image/webp": "52494646",
  };
  const type = req.file?.mimetype;
  if (!bytes || bytes.length < 24 || !Object.hasOwn(signatures, type)
      || !bytes.toString("hex", 0, 16).startsWith(signatures[type])
      || (type === "image/webp" && bytes.toString("ascii", 8, 15) !== "WEBPVP8")) {
    throw ApiError.badRequest("Upload a JPEG, PNG or WebP image up to 5 MB.");
  }
  const image = await InsightImage.create({ bytes, contentType: type });
  res.status(201).json({ success: true, url: `/api/insights/images/${image.id}` });
});

export const getInsightImage = asyncHandler(async (req, res) => {
  const image = await InsightImage.findById(req.params.id);
  if (!image) throw ApiError.notFound("Image not found.");
  res.type(image.contentType).send(image.bytes);
});

async function saveArticle(article) {
  try {
    await article.save();
  } catch (error) {
    if (error.name === "VersionError") {
      throw ApiError.conflict("The article changed. Reload it before saving.");
    }
    throw error;
  }
}

function createSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sanitizeContent(content) {
  return sanitizeHtml(content, {
    allowedTags: ["p", "div", "br", "h1", "h2", "h3", "h4", "strong", "b", "em", "i",
      "u", "s", "strike", "blockquote", "ol", "ul", "li", "a", "img"],
    allowedAttributes: { a: ["href"], img: ["src", "alt"] },
    allowedSchemes: ["http", "https"],
    allowProtocolRelative: false,
  });
}

// Also protect previews and detail pages for articles written before sanitization.
function articleData(article) {
  return { ...article.toObject(), content: sanitizeContent(article.content) };
}

function validateInsightPayload(body, isUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw ApiError.badRequest("An article is required.");
  }
  if ("isPublished" in body || "publishedAt" in body) {
    throw ApiError.badRequest("Use the publish action to change publication status.");
  }
  const payload = {};

  if (!isUpdate || body.title !== undefined) {
    payload.title = safeString(body.title);

    if (!payload.title || payload.title.length > 200) {
      throw ApiError.badRequest("A valid title is required (maximum 200 characters).");
    }
  }

  if (!isUpdate || body.excerpt !== undefined) {
    payload.excerpt = safeString(body.excerpt);

    if (!payload.excerpt || payload.excerpt.length > 500) {
      throw ApiError.badRequest("A valid excerpt is required (maximum 500 characters).");
    }
  }

  if (!isUpdate || body.content !== undefined) {
    if (typeof body.content !== "string" || !body.content.trim()) {
      throw ApiError.badRequest("Article content is required.");
    }

    payload.content = sanitizeContent(body.content);
    if (!sanitizeHtml(payload.content, { allowedTags: [] }).replace(/&nbsp;/g, " ").trim()
        && !payload.content.includes("<img src=")) {
      throw ApiError.badRequest("Article content is required.");
    }
  }

  if (!isUpdate || body.category !== undefined) {
    payload.category = safeString(body.category);

    if (!payload.category) {
      throw ApiError.badRequest("Article category is required.");
    }
  }

  if (!isUpdate || body.slug !== undefined) {
    payload.slug = createSlug(text(body.slug, { field: "Slug", max: 200 }) || payload.title);

    if (!payload.slug) {
      throw ApiError.badRequest("A valid article slug is required.");
    }
  }

  if (body.author !== undefined) {
    payload.author = text(body.author, { field: "Author", max: 120 }) || "NexCraft";
  }

  if (body.image !== undefined) {
    payload.image = text(body.image, { field: "Cover image", max: 2048 });
    if (payload.image && !/^\/api\/insights\/images\/[a-f0-9]{24}$/.test(payload.image)
        && (!URL.canParse(payload.image) || !/^https?:\/\//i.test(payload.image))) {
      throw ApiError.badRequest("Enter an HTTP or HTTPS image URL.");
    }
  }

  if (body.tags !== undefined) {
    if (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== "string")) {
      throw ApiError.badRequest("Tags must be an array.");
    }

    payload.tags = body.tags
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  if (body.readTime !== undefined) {
    const readTime = Number(body.readTime);

    if (!["number", "string"].includes(typeof body.readTime) || !Number.isInteger(readTime) || readTime < 1 || readTime > 120) {
      throw ApiError.badRequest("Read time must be between 1 and 120 minutes.");
    }

    payload.readTime = readTime;
  }

  if (body.featured !== undefined) {
    if (typeof body.featured !== "boolean") {
      throw ApiError.badRequest("Featured must be true or false.");
    }

    payload.featured = body.featured;
  }

  if (!Object.keys(payload).length) throw ApiError.badRequest("No article fields supplied.");
  return payload;
}

function sendList(res, items, total, page, limit, categories) {
  res.status(200).json({
    success: true,
    count: items.length,
    ...paginationFields(total, page, limit),
    data: items.map(articleData),
    categories: categories.sort(),
  });
}

// Public: Published Insights list
export const getInsights = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };

  const category = safeString(req.query.category);

  if (category) {
    filter.category = new RegExp("^" + escapeRegex(category) + "$", "i");
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "title",
    "excerpt",
    "category",
    "tags",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const order = { publishedAt: -1, createdAt: -1, _id: -1 };
  const [insights, total, featuredInsight, categoryRecords] = await Promise.all(
    [
      Insight.find(filter)
        .sort(req.query.sort === "latest" ? order : { featured: -1, ...order })
        .skip(skip)
        .limit(limit)
        .select("-content -__v"),

      Insight.countDocuments(filter),

      Insight.findOne({
        ...filter,
        featured: true,
      }).sort(order).select("-content -__v"),

      Insight.distinct("category", { isPublished: true }),
    ],
  );

  res.status(200).json({
    success: true,
    count: insights.length,
    ...paginationFields(total, page, limit),

    // Existing Insights.tsx response structure
    insights: insights.map((article) => ({
      ...article.toObject(),
      description: article.excerpt,
      thumbnail: article.image,
      articleUrl: `/insights/${article.slug}`,
    })),

    featuredInsight: featuredInsight
      ? {
          ...featuredInsight.toObject(),
          description: featuredInsight.excerpt,
          thumbnail: featuredInsight.image,
          articleUrl: `/insights/${featuredInsight.slug}`,
        }
      : null,

    categories: categoryRecords.sort((a, b) => a.localeCompare(b)),
  });
});

// Public: Single published article
export const getInsightBySlug = asyncHandler(async (req, res) => {
  const slug = safeString(req.params.slug).toLowerCase();

  const insight = await Insight.findOne({
    slug,
    isPublished: true,
  }).select("-__v");

  if (!insight) {
    res.status(404);
    throw new Error("Insight not found.");
  }

  res.status(200).json({
    success: true,
    data: articleData(insight),
  });
});

// Admin: List all articles, including drafts
export const getAdminInsights = asyncHandler(async (req, res) => {
  const filter = {};

  const state = safeString(req.query.state);

  if (state === "draft") filter.isPublished = false;
  if (state === "published") filter.isPublished = true;

  const category = safeString(req.query.category);

  if (category) filter.category = category;

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "title",
    "excerpt",
    "category",
    "slug",
    "tags",
  ]);

  if (searchConditions) filter.$or = searchConditions;

  const { page, limit, skip } = getPagination(req.query);

  const [insights, total, categories] = await Promise.all([
    Insight.find(filter)
      .sort({ updatedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v"),

    Insight.countDocuments(filter),
    Insight.distinct("category"),
  ]);

  res.set("Cache-Control", "no-store");
  sendList(res, insights, total, page, limit, categories);
});

// Admin: Create article
export const createInsight = asyncHandler(async (req, res) => {
  const payload = validateInsightPayload(req.body);

  const exists = await Insight.findOne({ slug: payload.slug });

  if (exists) {
    res.status(409);
    throw new Error("An article with this slug already exists.");
  }

  const insight = await Insight.create({
    ...payload,
    isPublished: false,
    publishedAt: null,
  });

  res.status(201).json({
    success: true,
    data: insight,
    message: "Insight created successfully.",
  });
});

// Admin: Update article
export const updateInsight = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error("Invalid insight ID.");
  }

  const payload = validateInsightPayload(req.body, true);

  const existing = await Insight.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Insight not found.");
  }

  if (existing.isPublished && !hasAdminPermission(req.admin, ADMIN_PERMISSIONS.contentPublish)) {
    throw ApiError.forbidden("Publishing permission is required to edit a live article.");
  }

  if (payload.slug) {
    const duplicate = await Insight.findOne({
      slug: payload.slug,
      _id: { $ne: existing._id },
    });

    if (duplicate) {
      res.status(409);
      throw new Error("An article with this slug already exists.");
    }
  }

  Object.assign(existing, payload);

  await saveArticle(existing);

  res.status(200).json({
    success: true,
    data: existing,
    message: "Insight updated successfully.",
  });
});

// Admin: Publish / unpublish
export const toggleInsightPublish = asyncHandler(async (req, res) => {
  const insight = await Insight.findById(req.params.id);

  if (!insight) {
    res.status(404);
    throw new Error("Insight not found.");
  }

  const requested = req.body?.isPublished;
  if (requested !== undefined && typeof requested !== "boolean") {
    throw ApiError.badRequest("Publication status must be true or false.");
  }
  insight.isPublished = requested ?? !insight.isPublished;

  if (insight.isPublished) {
    insight.publishedAt ??= new Date();
  } else {
    insight.publishedAt = null;
  }

  await saveArticle(insight);

  res.status(200).json({
    success: true,
    data: {
      isPublished: insight.isPublished,
      publishedAt: insight.publishedAt,
    },
    message: insight.isPublished
      ? "Insight published successfully."
      : "Insight unpublished successfully.",
  });
});

// Admin: Delete article
export const deleteInsight = asyncHandler(async (req, res) => {
  const insight = await Insight.findByIdAndDelete(req.params.id);

  if (!insight) {
    res.status(404);
    throw new Error("Insight not found.");
  }

  res.status(200).json({
    success: true,
    message: "Insight deleted successfully.",
  });
});
