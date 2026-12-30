import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { getPagination, paginationFields } from "../utils/pagination.js";
import {
  safePayload,
  findById,
  validateRecordId,
  referenceKeys,
  IMPORT_METADATA,
} from "../utils/workspace-helpers.js";
import Client from "../models/Client.js";
import Project from "../models/Project.js";
import TeamMember from "../models/TeamMember.js";
import Enquiry from "../models/Enquiry.js";
import AdminActivity from "../models/AdminActivity.js";

const configs = {
  clients: {
    model: Client,
    fields: [
      "name",
      "company",
      "email",
      "phone",
      "website",
      "industry",
      "location",
      "status",
      "ownerId",
      "enquiryId",
      "since",
      "notes",
      "communications",
      "legacyId",
    ],
    search: ["name", "company", "email", "industry", "location"],
    statuses: ["prospect", "active", "past"],
  },
  projects: {
    model: Project,
    fields: [
      "name",
      "client",
      "clientId",
      "enquiryId",
      "service",
      "stage",
      "status",
      "priority",
      "budget",
      "approvedQuotationId",
      "startDate",
      "dueDate",
      "description",
      "scope",
      "ownerId",
      "teamIds",
      "progress",
      "milestones",
      "tasks",
      "deliverables",
      "files",
      "approvals",
      "feedback",
      "activity",
      "notes",
      "archived",
      "legacyId",
    ],
    search: ["name", "client", "service", "description"],
    statuses: ["active", "archived", "complete", "on_hold"],
    stages: [
      "discovery",
      "proposal",
      "design",
      "development",
      "review",
      "launch",
      "support",
    ],
  },
  team: {
    model: TeamMember,
    fields: [
      "name",
      "email",
      "phone",
      "role",
      "designation",
      "department",
      "status",
      "capacity",
      "skills",
      "notes",
      "profileImage",
      "legacyId",
    ],
    search: ["name", "role", "designation", "department", "email", "skills"],
    statuses: ["active", "inactive"],
  },
};

const sortOptions = {
  clients: {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    name: { name: 1, _id: 1 },
    updated: { updatedAt: -1, _id: -1 },
  },
  projects: {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    due: { dueDate: 1, _id: 1 },
    progress: { progress: -1, _id: -1 },
    name: { name: 1, _id: 1 },
    updated: { updatedAt: -1, _id: -1 },
  },
  team: {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    name: { name: 1, _id: 1 },
    updated: { updatedAt: -1, _id: -1 },
  },
};

async function logAdminActivity(
  req,
  action,
  entityType,
  entityId,
  summary,
  ActivityModel = AdminActivity,
) {
  try {
    await ActivityModel.create({
      actor: req.admin._id,
      action,
      entityType,
      entityId: String(entityId),
      summary,
    });
  } catch {
    console.error("Unable to write admin activity record.");
  }
}

async function validateReferences(type, payload) {
  if (
    type === "clients" &&
    payload.enquiryId !== undefined &&
    payload.enquiryId !== null &&
    !(await Enquiry.exists({ _id: payload.enquiryId }))
  )
    throw ApiError.badRequest("Linked enquiry does not exist");
  if (type === "clients" && payload.ownerId) {
    if (!(await findById(TeamMember, payload.ownerId)))
      throw ApiError.badRequest("Relationship owner does not exist");
  }
  if (type === "projects") {
    if (payload.clientId && !(await findById(Client, payload.clientId)))
      throw ApiError.badRequest("Linked client does not exist");
    if (payload.ownerId && !(await findById(TeamMember, payload.ownerId)))
      throw ApiError.badRequest("Project owner does not exist");
    if (payload.teamIds !== undefined) {
      if (!Array.isArray(payload.teamIds) || payload.teamIds.length > 100)
        throw ApiError.badRequest(
          "Team assignments must be an array of at most 100 member IDs",
        );
      const members = await Promise.all(
        payload.teamIds.map((id) => findById(TeamMember, id)),
      );
      if (members.some((member) => !member))
        throw ApiError.badRequest("A project team member does not exist");
    }
    if (
      payload.enquiryId !== undefined &&
      payload.enquiryId !== null &&
      !(await Enquiry.exists({ _id: payload.enquiryId }))
    )
      throw ApiError.badRequest("Linked enquiry does not exist");
  }
}

export function createWorkspaceHandlers(
  type,
  modelOverride,
  dependencies = {},
) {
  const {
    model: configuredModel,
    fields,
    search,
    statuses,
    stages,
  } = configs[type];
  const model = modelOverride || configuredModel;
  const ActivityStore = dependencies.Activity || AdminActivity;
  const ProjectStore = dependencies.Project || Project;
  const TeamStore = dependencies.Team || TeamMember;
  const serialize = (item) => {
    const raw = typeof item.toJSON === "function" ? item.toJSON() : { ...item };
    const id =
      item.legacyId ||
      raw.legacyId ||
      raw.id ||
      (raw._id ? String(raw._id) : item.id);
    return { ...raw, id };
  };
  const list = asyncHandler(async (req, res) => {
    const baseFilter = type === "projects" ? { archived: false } : {};
    if (type === "projects" && req.query.includeArchived === "true")
      delete baseFilter.archived;
    const term =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";
    if (term) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      baseFilter.$or = search.map((field) => ({
        [field]: { $regex: escaped, $options: "i" },
      }));
    }
    if (
      type === "projects" &&
      typeof req.query.clientId === "string" &&
      req.query.clientId.trim()
    ) {
      baseFilter.clientId = req.query.clientId.trim().slice(0, 80);
    }
    const filter = { ...baseFilter };
    const state = req.query.status;
    const stage = req.query.stage;
    if (state && !statuses.includes(state))
      throw ApiError.badRequest("Unsupported status filter");
    if (state) filter.status = state;
    if (type === "projects" && stage && !stages.includes(stage))
      throw ApiError.badRequest("Unsupported project stage filter");
    if (stage) filter.stage = stage;
    if (type === "team" && req.query.role)
      filter.role = String(req.query.role).slice(0, 100);
    const sortKey = typeof req.query.sort === "string" ? req.query.sort : "";
    const { page, limit, skip } = getPagination(req.query);
    const extras = { projectTotals: {}, activeProjectTotals: {}, workload: {} };
    const payloadExtras = {};
    let items;
    let total;

    if (
      sortKey === "projects" &&
      type === "clients" &&
      typeof model.aggregate === "function" &&
      ProjectStore.collection?.name
    ) {
      // "Most projects" needs a computed count, so page it with an aggregation
      // while keeping total and pagination identical to the regular list.
      [total, items] = await Promise.all([
        model.countDocuments(filter),
        model.aggregate([
          { $match: filter },
          {
            $lookup: {
              from: ProjectStore.collection.name,
              let: { clientLegacyId: "$legacyId", clientDocId: "$_id" },
              pipeline: [
                {
                  $match: {
                    archived: false,
                    $expr: {
                      $or: [
                        {
                          $and: [
                            {
                              $ne: [
                                { $ifNull: ["$$clientLegacyId", null] },
                                null,
                              ],
                            },
                            { $eq: ["$clientId", "$$clientLegacyId"] },
                          ],
                        },
                        { $eq: ["$clientId", { $toString: "$$clientDocId" }] },
                      ],
                    },
                  },
                },
                { $count: "value" },
              ],
              as: "__projectDocs",
            },
          },
          {
            $addFields: {
              __projectCount: {
                $ifNull: [{ $arrayElemAt: ["$__projectDocs.value", 0] }, 0],
              },
            },
          },
          { $sort: { __projectCount: -1, createdAt: -1, _id: -1 } },
          { $skip: skip },
          { $limit: limit },
          { $project: { __v: 0, __projectDocs: 0 } },
        ]),
      ]);
    } else {
      let sort = { updatedAt: -1, _id: -1 };
      if (sortKey) {
        const allowed = sortOptions[type];
        if (!allowed || !Object.hasOwn(allowed, sortKey))
          throw ApiError.badRequest("Unsupported sort option");
        sort = allowed[sortKey];
      }
      [items, total] = await Promise.all([
        model
          .find(filter)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .select("-__v +legacyId"),
        model.countDocuments(filter),
      ]);
    }

    // Extra, backward-compatible aggregate fields keep filter chips, KPI cards
    // and relationship badges accurate even though lists are paginated.
    if (typeof model.aggregate === "function") {
      try {
        if (type === "clients") {
          const rows = await model.aggregate([
            { $match: baseFilter },
            { $group: { _id: "$status", count: { $sum: 1 } } },
          ]);
          const statusCounts = Object.fromEntries(
            (rows || []).map((row) => [row._id, row.count]),
          );
          payloadExtras.facets = { status: statusCounts };

          if (typeof ProjectStore.aggregate === "function") {
            const projectRows = await ProjectStore.aggregate([
              { $match: { archived: false } },
              {
                $group: {
                  _id: { clientId: "$clientId", stage: "$stage" },
                  count: { $sum: 1 },
                },
              },
            ]);
            for (const row of projectRows || []) {
              const key = String(row._id?.clientId || "");
              if (!key) continue;
              extras.projectTotals[key] =
                (extras.projectTotals[key] || 0) + row.count;
              if (row._id?.stage !== "support") {
                extras.activeProjectTotals[key] =
                  (extras.activeProjectTotals[key] || 0) + row.count;
              }
            }
          }

          const rawClientIds = Object.keys(extras.projectTotals);
          if (rawClientIds.length) {
            const objectIds = rawClientIds.filter((id) =>
              mongoose.isValidObjectId(id),
            );
            const linkage = [{ legacyId: { $in: rawClientIds } }];
            if (objectIds.length) linkage.push({ _id: { $in: objectIds } });
            payloadExtras.summary = {
              withProjects: await model.countDocuments({
                $and: [baseFilter, { $or: linkage }],
              }),
            };
          } else {
            payloadExtras.summary = { withProjects: 0 };
          }
        } else if (type === "projects") {
          const facetFilter = state
            ? { ...baseFilter, status: state }
            : baseFilter;
          const today = new Date().toISOString().slice(0, 10);
          const [insight] = await model.aggregate([
            { $match: facetFilter },
            {
              $facet: {
                stages: [{ $group: { _id: "$stage", count: { $sum: 1 } } }],
                active: [
                  { $match: { stage: { $ne: "support" } } },
                  { $count: "value" },
                ],
                overdue: [
                  {
                    $match: {
                      dueDate: { $ne: "", $lt: today },
                      stage: { $nin: ["launch", "support"] },
                    },
                  },
                  { $count: "value" },
                ],
                unassigned: [
                  { $match: { ownerId: "", stage: { $ne: "support" } } },
                  { $count: "value" },
                ],
                complete: [
                  { $match: { progress: { $gte: 100 } } },
                  { $count: "value" },
                ],
                total: [{ $count: "value" }],
              },
            },
          ]);
          payloadExtras.facets = {
            stage: Object.fromEntries(
              (insight?.stages || []).map((row) => [row._id, row.count]),
            ),
          };
          payloadExtras.summary = {
            total: insight?.total?.[0]?.value || 0,
            active: insight?.active?.[0]?.value || 0,
            overdue: insight?.overdue?.[0]?.value || 0,
            unassigned: insight?.unassigned?.[0]?.value || 0,
            complete: insight?.complete?.[0]?.value || 0,
          };
        } else if (type === "team") {
          const [insight] = await model.aggregate([
            { $match: baseFilter },
            {
              $facet: {
                statuses: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
                roles: [
                  { $group: { _id: "$role" } },
                  { $match: { _id: { $ne: "" } } },
                  { $sort: { _id: 1 } },
                ],
              },
            },
          ]);
          const statusCounts = Object.fromEntries(
            (insight?.statuses || []).map((row) => [row._id, row.count]),
          );
          const roles = (insight?.roles || [])
            .map((row) => row._id)
            .filter(Boolean);
          payloadExtras.facets = { status: statusCounts, roles };

          if (typeof ProjectStore.aggregate === "function") {
            const workloadRows = await ProjectStore.aggregate([
              { $match: { archived: false } },
              {
                $project: {
                  assignees: {
                    $setUnion: [
                      { $cond: [{ $isArray: "$teamIds" }, "$teamIds", []] },
                      { $cond: [{ $ne: ["$ownerId", ""] }, ["$ownerId"], []] },
                    ],
                  },
                },
              },
              { $unwind: "$assignees" },
              { $match: { assignees: { $nin: ["", null] } } },
              { $group: { _id: "$assignees", count: { $sum: 1 } } },
            ]);
            for (const row of workloadRows || []) {
              if (row._id) extras.workload[String(row._id)] = row.count;
            }
          }

          payloadExtras.summary = {
            total: Object.values(statusCounts).reduce(
              (sum, count) => sum + count,
              0,
            ),
            active: statusCounts.active || 0,
            inactive: statusCounts.inactive || 0,
            rolesCovered: roles.length,
            assigned: Object.keys(extras.workload).length,
          };
        }
      } catch {
        // Aggregate extras are optional; never fail the primary list response.
      }
    }

    const serialized = items.map((item) => {
      const record = serialize(item);
      const keys = referenceKeys(record);
      if (type === "clients") {
        record.projectCount = keys.reduce(
          (max, key) => Math.max(max, extras.projectTotals[key] || 0),
          0,
        );
        record.activeProjectCount = keys.reduce(
          (max, key) => Math.max(max, extras.activeProjectTotals[key] || 0),
          0,
        );
      } else if (type === "team") {
        record.workloadCount = keys.reduce(
          (max, key) => Math.max(max, extras.workload[key] || 0),
          0,
        );
      }
      return record;
    });

    res.json({
      success: true,
      data: serialized,
      pagination: paginationFields(total, page, limit),
      ...payloadExtras,
    });
  });
  const create = asyncHandler(async (req, res) => {
    const payload = safePayload(req.body, fields);
    await validateReferences(type, payload);
    const reconcileLegacy = async (existing) => {
      const clientUpdatedAt = Date.parse(req.body.updatedAt);
      const serverUpdatedAt = existing.updatedAt?.getTime?.() || 0;
      if (
        payload.legacyId &&
        Number.isFinite(clientUpdatedAt) &&
        clientUpdatedAt > serverUpdatedAt
      ) {
        const { legacyId, ...editableFields } = payload;
        Object.assign(existing, editableFields);
        await existing.save();
      }
      return res.status(200).json({
        success: true,
        data: { ...existing.toJSON(), id: existing.legacyId || existing.id },
      });
    };
    if (payload.legacyId) {
      const previous = await model
        .findOne({ legacyId: payload.legacyId })
        .select("+legacyId");
      if (previous) return reconcileLegacy(previous);
    }
    if (["clients", "team"].includes(type) && payload.email) {
      const existing = await model.findOne({
        email: payload.email.toLowerCase(),
      });
      if (existing)
        throw ApiError.conflict(
          `A ${type === "clients" ? "client" : "team member"} with this email already exists`,
        );
    }
    let item;
    try {
      item = await model.create(payload);
    } catch (error) {
      if (error.code === 11000 && payload.legacyId) {
        const existingLegacy = await model
          .findOne({ legacyId: payload.legacyId })
          .select("+legacyId");
        if (existingLegacy) return reconcileLegacy(existingLegacy);
      }
      throw error;
    }
    const labels = {
      clients: "client",
      projects: "project",
      team: "team member",
    };
    await logAdminActivity(
      req,
      "created",
      type === "clients"
        ? "client"
        : type === "projects"
          ? "project"
          : "team_member",
      item.legacyId || item.id,
      `${labels[type]} created`,
      ActivityStore,
    );
    res.status(201).json({
      success: true,
      data: { ...item.toJSON(), id: item.legacyId || item.id },
    });
  });
  const read = asyncHandler(async (req, res) => {
    validateRecordId(req.params.id);
    const item = await findById(model, req.params.id);
    if (!item) throw ApiError.notFound(`${type.slice(0, -1)} not found`);
    res.json({
      success: true,
      data: { ...item.toJSON(), id: item.legacyId || item.id },
    });
  });
  const update = asyncHandler(async (req, res) => {
    validateRecordId(req.params.id);
    const payload = safePayload(
      req.body,
      fields.filter((field) => field !== "legacyId"),
    );
    await validateReferences(type, payload);
    const item = await findById(model, req.params.id);
    if (!item) throw ApiError.notFound(`${type.slice(0, -1)} not found`);
    Object.assign(item, payload);
    await item.save();
    const labels = {
      clients: "client",
      projects: "project",
      team: "team member",
    };
    await logAdminActivity(
      req,
      "updated",
      type === "clients"
        ? "client"
        : type === "projects"
          ? "project"
          : "team_member",
      item.legacyId || item.id,
      `${labels[type]} updated`,
      ActivityStore,
    );
    res.json({
      success: true,
      data: { ...item.toJSON(), id: item.legacyId || item.id },
    });
  });
  const remove = asyncHandler(async (req, res) => {
    validateRecordId(req.params.id);
    const item = await findById(model, req.params.id);
    if (!item) throw ApiError.notFound(`${type.slice(0, -1)} not found`);
    const ClientStore = dependencies.Client || Client;
    const recordKeys = referenceKeys(item);
    if (
      type === "clients" &&
      (await ProjectStore.exists({ clientId: { $in: recordKeys } }))
    )
      throw ApiError.conflict(
        "This client has linked projects and cannot be deleted",
      );
    if (type === "team") {
      const [ownedProject, assignedProject, ownedClient] = await Promise.all([
        ProjectStore.exists({ ownerId: { $in: recordKeys } }),
        ProjectStore.exists({ teamIds: { $in: recordKeys } }),
        ClientStore.exists({ ownerId: { $in: recordKeys } }),
      ]);
      if (ownedProject || assignedProject || ownedClient)
        throw ApiError.conflict(
          "This team member is assigned to clients or projects and cannot be deleted",
        );
    }
    if (type === "projects") {
      item.archived = true;
      item.status = "archived";
      await item.save();
      await logAdminActivity(
        req,
        "archived",
        "project",
        item.legacyId || item.id,
        "Project archived",
        ActivityStore,
      );
      return res.json({
        success: true,
        data: { id: item.legacyId || item.id, archived: true },
      });
    }
    await item.deleteOne();
    await logAdminActivity(
      req,
      "deleted",
      type === "clients" ? "client" : "team_member",
      item.legacyId || item.id,
      `${type === "clients" ? "client" : "team member"} deleted`,
      ActivityStore,
    );
    res.json({ success: true, data: { id: req.params.id } });
  });
  return { list, create, read, update, remove };
}

export function csvCell(value) {
  let text =
    value == null
      ? ""
      : Array.isArray(value)
        ? value.join("; ")
        : String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function makeCsvExport(type) {
  return asyncHandler(async (req, res) => {
    const { model, search, statuses, stages } = configs[type];
    const filter = type === "projects" ? { archived: false } : {};
    const term =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";
    if (term) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = search.map((field) => ({
        [field]: { $regex: escaped, $options: "i" },
      }));
    }
    if (req.query.status) {
      if (!statuses.includes(req.query.status))
        throw ApiError.badRequest("Unsupported status filter");
      filter.status = req.query.status;
    }
    if (type === "projects" && req.query.stage) {
      if (!stages.includes(req.query.stage))
        throw ApiError.badRequest("Unsupported project stage filter");
      filter.stage = req.query.stage;
    }
    if (type === "team" && req.query.role)
      filter.role = String(req.query.role).slice(0, 100);
    if (
      type === "projects" &&
      typeof req.query.clientId === "string" &&
      req.query.clientId.trim()
    ) {
      filter.clientId = req.query.clientId.trim().slice(0, 80);
    }
    if (req.query.includeArchived === "true" && type === "projects")
      delete filter.archived;
    const sortKey = typeof req.query.sort === "string" ? req.query.sort : "";
    let sort = { updatedAt: -1, _id: -1 };
    if (
      sortKey &&
      sortOptions[type] &&
      Object.hasOwn(sortOptions[type], sortKey)
    ) {
      sort = sortOptions[type][sortKey];
    }
    const columns = {
      clients: [
        "name",
        "company",
        "email",
        "phone",
        "website",
        "industry",
        "location",
        "status",
        "since",
        "createdAt",
      ],
      projects: [
        "name",
        "client",
        "service",
        "stage",
        "status",
        "priority",
        "budget",
        "startDate",
        "dueDate",
        "description",
        "createdAt",
      ],
      team: [
        "name",
        "email",
        "role",
        "designation",
        "department",
        "status",
        "skills",
        "createdAt",
      ],
    }[type];
    const records = await model
      .find(filter)
      .sort(sort)
      .limit(10001)
      .select(columns.join(" "));
    if (records.length > 10000)
      throw new ApiError(
        413,
        "Export is limited to 10,000 filtered records; narrow the filters and try again",
      );
    const lines = [
      columns.map(csvCell).join(","),
      ...records.map((record) =>
        columns.map((field) => csvCell(record[field])).join(","),
      ),
    ];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="nexcraft-${type}.csv"`,
    );
    res.send(`\uFEFF${lines.join("\r\n")}`);
  });
}

export const clients = createWorkspaceHandlers("clients");
export const projects = createWorkspaceHandlers("projects");
export const team = createWorkspaceHandlers("team");
export const exportClients = makeCsvExport("clients");
export const exportProjects = makeCsvExport("projects");
export const exportTeam = makeCsvExport("team");

export const createClientFromWonEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.enquiryId);
  if (!enquiry) throw ApiError.notFound("Enquiry not found");
  if (enquiry.status !== "won")
    throw ApiError.badRequest(
      "Only a won enquiry can be converted to a client",
    );
  const requestedName = req.body?.clientName;
  if (
    requestedName !== undefined &&
    (typeof requestedName !== "string" ||
      !requestedName.trim() ||
      requestedName.trim().length > 150)
  )
    throw ApiError.badRequest("Client name must be 1 to 150 characters");
  let client = await Client.findOne({ enquiryId: enquiry._id });
  if (!client) client = await Client.findOne({ email: enquiry.email });
  if (!client)
    client = await Client.create({
      name: requestedName?.trim() || enquiry.clientName,
      company: enquiry.company,
      email: enquiry.email,
      phone: enquiry.phone,
      status: "active",
      enquiryId: enquiry._id,
    });
  else if (!client.enquiryId) {
    client.enquiryId = enquiry._id;
    await client.save();
  }
  await logAdminActivity(
    req,
    "enquiry_converted",
    "client",
    client.id,
    "Won enquiry converted to client",
  );
  res
    .status(201)
    .json({ success: true, data: { ...client.toJSON(), id: client.id } });
});
