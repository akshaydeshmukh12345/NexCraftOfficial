import { ADMIN_PERMISSIONS, hasAdminPermission } from "../config/admin-permissions.js";
import ApiError from "../utils/ApiError.js";
import PortfolioProject from "../models/PortfolioProject.js";
import Testimonial from "../models/Testimonial.js";
import FAQ from "../models/FAQ.js";
import Service from "../models/Service.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildCaseInsensitiveSearch, pickAllowed, safeString } from "../utils/query.js";
import { getPagination, paginationFields } from "../utils/pagination.js";

export function canPublish(req) {
  return hasAdminPermission(req.admin, ADMIN_PERMISSIONS.contentPublish);
}

// Include visibility in the write filter so a concurrent publish cannot expose a draft edit.
export async function updateContent(Model, req, payload, visibility = "isPublished") {
  const filter = { _id: req.params.id };
  if (!canPublish(req)) filter[visibility] = false;
  const updated = await Model.findOneAndUpdate(filter, { $set: payload }, {
    returnDocument: "after", runValidators: true,
  }).select("-__v");
  if (!updated && !canPublish(req) && await Model.exists({ _id: req.params.id })) {
    throw ApiError.forbidden("Publishing permission is required to edit live content.");
  }
  return updated;
}

function contentSort(value, allowed) {
  const key = pickAllowed(value, allowed);
  if (key === "updated") return { updatedAt: -1, _id: -1 };
  if (key === "newest") return { createdAt: -1, _id: -1 };
  if (key === "rating") return { rating: -1, _id: -1 };
  if (key) return { [key]: 1, _id: 1 };
  return { order: 1, createdAt: -1, _id: -1 };
}

function sendList(res, items, total, page, limit) {
  res.status(200).json({
    success: true,
    count: items.length,
    ...paginationFields(total, page, limit),
    data: items,
  });
}

// @desc    List every portfolio project, including drafts
// @route   GET /api/admin/portfolio
// @access  Private (Admin)
export const getAdminPortfolio = asyncHandler(async (req, res) => {
  const filter = {};
  const state = pickAllowed(req.query.state, ["draft", "published"]);
  const category = safeString(req.query.category);

  if (state) {
    filter.isPublished = state === "published";
  }

  if (category) {
    filter.category = category;
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "title",
    "tagline",
    "client",
    "slug",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const [projects, total] = await Promise.all([
    PortfolioProject.find(filter)
      .sort(contentSort(req.query.sort, ["title", "updated"]))
      .skip(skip)
      .limit(limit)
      .select("-__v"),
    PortfolioProject.countDocuments(filter),
  ]);

  sendList(res, projects, total, page, limit);
});

// @desc    List every testimonial, including hidden ones
// @route   GET /api/admin/testimonials
// @access  Private (Admin)
export const getAdminTestimonials = asyncHandler(async (req, res) => {
  const filter = {};
  const state = pickAllowed(req.query.state, ["hidden", "published"]);

  if (state) {
    filter.isPublished = state === "published";
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "name",
    "company",
    "content",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const [testimonials, total] = await Promise.all([
    Testimonial.find(filter)
      .sort(contentSort(req.query.sort, ["rating", "name", "newest"]))
      .skip(skip)
      .limit(limit)
      .select("-__v"),
    Testimonial.countDocuments(filter),
  ]);

  sendList(res, testimonials, total, page, limit);
});

// @desc    List every FAQ, including inactive ones
// @route   GET /api/admin/faqs
// @access  Private (Admin)
export const getAdminFAQs = asyncHandler(async (req, res) => {
  const filter = {};
  const state = pickAllowed(req.query.state, ["active", "inactive"]);
  const category = safeString(req.query.category);

  if (state) {
    filter.isActive = state === "active";
  }

  if (category) {
    filter.category = category;
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "question",
    "answer",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const [faqs, total] = await Promise.all([
    FAQ.find(filter)
      .sort(contentSort(req.query.sort, ["question", "updated"]))
      .skip(skip)
      .limit(limit)
      .select("-__v"),
    FAQ.countDocuments(filter),
  ]);

  sendList(res, faqs, total, page, limit);
});

// @desc    List every service, including deactivated ones
// @route   GET /api/admin/services
// @access  Private (Admin)
export const getAdminServices = asyncHandler(async (req, res) => {
  const filter = {};
  const state = pickAllowed(req.query.state, ["active", "inactive"]);
  const category = safeString(req.query.category);

  if (state) {
    filter.isActive = state === "active";
  }

  if (category) {
    filter.category = category;
  }

  const { page, limit, skip } = getPagination(req.query);

  const matches = buildCaseInsensitiveSearch(req.query.search, ["title", "slug", "description"]);
  if (matches) filter.$or = matches;

  const [services, total] = await Promise.all([
    Service.find(filter)
      .sort({ order: 1, title: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .select("-__v"),
    Service.countDocuments(filter),
  ]);

  sendList(res, services, total, page, limit);
});
