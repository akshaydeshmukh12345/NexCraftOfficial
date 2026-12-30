import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { getPagination, paginationFields } from "../utils/pagination.js";
import AdminActivity from "../models/AdminActivity.js";
import Admin from "../models/Admin.js";

export const ACTIVITY_ACTIONS = ["created", "updated", "archived", "deleted", "enquiry_converted"];
export const ACTIVITY_MODULES = ["client", "project", "team_member"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function createActivityHandlers({
  ActivityModel = AdminActivity,
  AdminModel = Admin,
} = {}) {
  const list = asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.action) {
      const action = String(req.query.action);
      if (!ACTIVITY_ACTIONS.includes(action)) throw ApiError.badRequest("Unsupported activity action filter");
      filter.action = action;
    }

    const moduleValue = req.query.module ?? req.query.entityType;
    if (moduleValue) {
      const entityType = String(moduleValue);
      if (!ACTIVITY_MODULES.includes(entityType)) throw ApiError.badRequest("Unsupported activity module filter");
      filter.entityType = entityType;
    }

    const term = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    if (term) {
      const escaped = escapeRegex(term);
      filter.$or = [
        { summary: { $regex: escaped, $options: "i" } },
        { entityId: { $regex: escaped, $options: "i" } },
      ];
    }

    const { page, limit, skip } = getPagination(req.query);
    const [records, total] = await Promise.all([
      ActivityModel.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .select("actor action entityType entityId summary createdAt")
        .lean(),
      ActivityModel.countDocuments(filter),
    ]);

    const actorIds = Array.from(
      new Set(
        records
          .map((record) => String(record.actor || ""))
          .filter((id) => mongoose.isValidObjectId(id)),
      ),
    );
    const adminsById = new Map();
    if (actorIds.length && typeof AdminModel.find === "function") {
      const admins = await AdminModel.find({ _id: { $in: actorIds } })
        .select("name role")
        .lean();
      for (const admin of admins) {
        adminsById.set(String(admin._id), admin);
      }
    }

    const data = records.map((record) => {
      const actorId = String(record.actor || "");
      const admin = adminsById.get(actorId);
      return {
        id: String(record._id),
        actor: admin
          ? { id: actorId, name: admin.name || "Admin", role: admin.role || "" }
          : { id: actorId, name: "Unknown admin", role: "" },
        action: record.action,
        entityType: record.entityType,
        entityId: record.entityId,
        summary: record.summary,
        createdAt: record.createdAt,
      };
    });

    res.json({
      success: true,
      data,
      pagination: paginationFields(total, page, limit),
    });
  });

  return { list };
}

export const activity = createActivityHandlers();
