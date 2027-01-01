import { updateContent } from "./admin.content.controller.js";
import PortfolioProject from "../models/PortfolioProject.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  validatePortfolioCreate,
  validatePortfolioUpdate,
} from "../validators/content.validator.js";
import { buildCaseInsensitiveSearch, safeString } from "../utils/query.js";
import { getPagination, paginationFields } from "../utils/pagination.js";

// @desc    Get all published portfolio projects
// @route   GET /api/portfolio
// @access  Public
export const getPortfolio = asyncHandler(async (req, res) => {
  // Drafts are admin-only now (see /api/admin/portfolio).
  const filter = { isPublished: true };
  const category = safeString(req.query.category);

  if (category) {
    filter.category = category;
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "title",
    "tagline",
    "client",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const [projects, total] = await Promise.all([
    PortfolioProject.find(filter)
      .sort({ order: 1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v -budget -services"),
    PortfolioProject.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: projects.length,
    ...paginationFields(total, page, limit),
    data: projects,
  });
});

// @desc    Get single published portfolio project
// @route   GET /api/portfolio/:slug
// @access  Public
export const getPortfolioBySlug = asyncHandler(async (req, res) => {
  const slug = safeString(req.params.slug).toLowerCase();
  const project = await PortfolioProject.findOne({
    slug,
    isPublished: true,
  })
    .populate({ path: "services", select: "title slug", match: { isActive: true } })
    .select("-__v -budget");

  if (!project) {
    res.status(404);
    throw new Error("Portfolio project not found");
  }

  res.status(200).json({
    success: true,
    data: project,
  });
});

// @desc    Create portfolio project (Admin)
// @route   POST /api/portfolio
// @access  Private (Admin)
export const createPortfolio = asyncHandler(async (req, res) => {
  const payload = validatePortfolioCreate(req.body);

  const projectExists = await PortfolioProject.findOne({ slug: payload.slug });

  if (projectExists) {
    res.status(409);
    throw new Error("A portfolio project with that slug already exists");
  }

  const project = new PortfolioProject({
    ...payload,
    isPublished: false, // New projects start as drafts.
  });

  const savedProject = await project.save();

  res.status(201).json({
    success: true,
    data: savedProject,
    message: "Portfolio project created successfully",
  });
});

// @desc    Update portfolio project
// @route   PATCH /api/portfolio/:id
// @access  Private (Admin)
export const updatePortfolio = asyncHandler(async (req, res) => {
  const payload = validatePortfolioUpdate(req.body);

  const project = await updateContent(PortfolioProject, req, payload, "isPublished");

  if (!project) {
    res.status(404);
    throw new Error("Portfolio project not found");
  }

  res.status(200).json({
    success: true,
    data: project,
    message: "Portfolio project updated successfully",
  });
});

// @desc    Publish/unpublish portfolio project
// @route   PATCH /api/portfolio/:id/publish
// @access  Private (Admin)
export const togglePublish = asyncHandler(async (req, res) => {
  const project = await PortfolioProject.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error("Portfolio project not found");
  }

  project.isPublished = !project.isPublished;
  await project.save();

  res.status(200).json({
    success: true,
    data: { isPublished: project.isPublished },
    message: `Portfolio project ${project.isPublished ? "published" : "unpublished"} successfully`,
  });
});

export const deletePortfolio = asyncHandler(async (req, res) => {
  const project = await PortfolioProject.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ success: false, message: "Project not found" });
  res.json({ success: true, message: "Portfolio project deleted." });
});
