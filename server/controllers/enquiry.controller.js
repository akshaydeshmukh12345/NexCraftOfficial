import ApiError from "../utils/ApiError.js";
import { text } from "../validators/helpers.js";
import mongoose from "mongoose";

import Enquiry from "../models/Enquiry.js";
import Service from "../models/Service.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendEnquiryNotification } from "../services/email.service.js";
import {
  ENQUIRY_STATUSES,
  validateEnquiryEdit,
  validateEnquiryNotes,
  validateEnquiryPayload,
  validateEnquiryStatus,
} from "../validators/enquiry.validator.js";
import {
  buildCaseInsensitiveSearch,
  pickAllowed,
} from "../utils/query.js";
import { getPagination, paginationFields } from "../utils/pagination.js";

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000;

async function resolveServiceIds(selectedServices) {
  if (!Array.isArray(selectedServices) || selectedServices.length === 0) {
    return [];
  }

  const objectIds = [];
  const terms = [];

  for (const item of selectedServices) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (mongoose.Types.ObjectId.isValid(trimmed)) {
      objectIds.push(trimmed);
    } else {
      terms.push(trimmed);
    }
  }

  if (terms.length > 0) {
    const escaped = terms.map(
      (term) => new RegExp(`^${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    );
    const matched = await Service.find({
      isActive: true,
      $or: [
        { title: { $in: escaped } },
        { slug: { $in: terms.map((term) => term.toLowerCase().replace(/\s+/g, "-")) } },
        {
          category: {
            $in: terms.map((term) => term.toLowerCase().replace(/\s+/g, "-")),
          },
        },
      ],
    }).select("_id");

    for (const doc of matched) {
      objectIds.push(doc._id);
    }
  }

  const active = await Service.find({ _id: { $in: objectIds }, isActive: true }).select("_id");
  return active.map((service) => service._id);
}

// @desc    Submit new enquiry
// @route   POST /api/enquiries
// @access  Public
export const submitEnquiry = asyncHandler(async (req, res) => {
  const payload = validateEnquiryPayload(req.body);

  // Safe duplicate-submission check within 5 minutes.
  const recentDuplicate = await Enquiry.findOne({
    email: payload.email,
    projectDescription: payload.projectDescription,
    createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
  });

  if (recentDuplicate) {
    return res.status(200).json({
      success: true,
      duplicate: true,
      message: "Enquiry already received",
    });
  }

  const resolvedServices = await resolveServiceIds(payload.selectedServices);

  if (payload.selectedServices?.length && !resolvedServices.length) {
    return res.status(400).json({ success: false, message: "Choose an available service." });
  }

  const newEnquiry = new Enquiry({
    clientName: payload.clientName,
    email: payload.email,
    phone: payload.phone,
    company: payload.company,
    selectedServices: resolvedServices,
    projectType: payload.projectType,
    preferredContactMethod: payload.preferredContactMethod,
    projectDescription: payload.projectDescription,
    projectGoals: payload.projectGoals,
    targetAudience: payload.targetAudience,
    budget: payload.budget,
    timeline: payload.timeline,
    referenceUrls: payload.referenceUrls,
    additionalNotes: payload.additionalNotes,
    privacyConsent: payload.privacyConsent,
    status: "new",
    owner: null,
  });

  const savedEnquiry = await newEnquiry.save();

  // Email delivery is independent of database persistence.
  const emailResult = await sendEnquiryNotification(savedEnquiry).catch(() => ({ sent: false }));

  res.status(201).json({
    success: true,
    data: {
      id: savedEnquiry._id,
      referenceId: savedEnquiry.referenceId,
      clientName: savedEnquiry.clientName,
      email: savedEnquiry.email,
      phone: savedEnquiry.phone,
      company: savedEnquiry.company,
      status: savedEnquiry.status,
      createdAt: savedEnquiry.createdAt,
    },
    emailNotification: { sent: emailResult.sent },
    message: "Enquiry submitted successfully",
  });
});

// @desc    Get all enquiries (with filtering)
// @route   GET /api/enquiries
// @access  Private (Admin)
export const getEnquiries = asyncHandler(async (req, res) => {
  const reminders = req.query.view === "followUps";
  const filter = reminders ? { "followUps.done": false } : {};
  const status = pickAllowed(req.query.status, ENQUIRY_STATUSES);

  if (status) {
    filter.status = status;
  }

  const searchConditions = buildCaseInsensitiveSearch(req.query.search, [
    "clientName",
    "email",
    "referenceId",
  ]);

  if (searchConditions) {
    filter.$or = searchConditions;
  }

  const { page, limit, skip } = getPagination(req.query);

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select(reminders ? "followUps" : "-__v"),
    Enquiry.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: enquiries.length,
    ...paginationFields(total, page, limit),
    data: enquiries,
  });
});

// @desc    Get single enquiry
// @route   GET /api/enquiries/:id
// @access  Private (Admin)
export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).select("-__v");

  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.status(200).json({
    success: true,
    data: enquiry,
  });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const { note, followUp, completeFollowUp } = req.body;
  const filter = { _id: req.params.id };
  let update;
  if (note !== undefined) {
    const body = text(note, { field: "Working note", required: true, max: 3000 });
    update = { $push: { notesLog: { body, at: new Date() } } };
  } else if (followUp !== undefined) {
    const title = text(followUp?.title, { field: "Follow-up", required: true, max: 160 });
    const date = text(followUp?.date, { field: "Due date", required: true, max: 10 });
    const parsed = new Date(date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== date) {
      throw ApiError.badRequest("Enter a valid due date.");
    }
    update = { $push: { followUps: { title, date, done: false, createdAt: new Date() } } };
  } else if (completeFollowUp !== undefined) {
    if (!mongoose.isObjectIdOrHexString(completeFollowUp?.id) || typeof completeFollowUp.done !== "boolean") {
      throw ApiError.badRequest("Choose a follow-up and its completion status.");
    }
    filter["followUps._id"] = completeFollowUp.id;
    update = { $set: { "followUps.$.done": completeFollowUp.done } };
  } else {
    update = { $set: validateEnquiryEdit(req.body) };
  }
  const enquiry = await Enquiry.findOneAndUpdate(filter, update, {
    returnDocument: "after", runValidators: true,
  }).select("-__v");
  if (!enquiry) return res.status(404).json({ success: false, message: "Enquiry not found" });
  res.json({ success: true, data: enquiry, message: "Enquiry updated." });
});

// @desc    Update enquiry status
// @route   PATCH /api/enquiries/:id/status
// @access  Private (Admin)
export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const { status } = validateEnquiryStatus(req.body);

  if (!ENQUIRY_STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${ENQUIRY_STATUSES.join(", ")}`);
  }

  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: "after", runValidators: true },
  ).select("-__v");

  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.status(200).json({
    success: true,
    data: { status: enquiry.status },
    message: "Enquiry status updated successfully",
  });
});

// @desc    Add admin notes to enquiry
// @route   PATCH /api/enquiries/:id/notes
// @access  Private (Admin)
export const addEnquiryNotes = asyncHandler(async (req, res) => {
  const { notes } = validateEnquiryNotes(req.body);

  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { adminNotes: notes },
    { returnDocument: "after", runValidators: true },
  ).select("-__v");

  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.status(200).json({
    success: true,
    data: { adminNotes: enquiry.adminNotes },
    message: "Notes added successfully",
  });
});
