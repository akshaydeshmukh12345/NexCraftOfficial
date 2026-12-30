/**
 * Workspace controller helper utilities.
 *
 * Pure utility functions extracted from admin.workspace.controller.js to
 * reduce its size and improve readability. These functions have no
 * controller-specific behaviour and can be unit-tested independently.
 *
 * No API behaviour changes — only code organisation.
 */
import mongoose from "mongoose";
import ApiError from "./ApiError.js";

/**
 * Metadata fields that are always allowed in import payloads and are not
 * validated against the entity's field whitelist.
 */
export const IMPORT_METADATA = new Set([
  "id",
  "_id",
  "createdAt",
  "updatedAt",
  "__v",
  "team",
  "legacyId",
  "workloadCount",
]);

/**
 * Validates and sanitizes a request body against an allowed field list.
 * Strips unsupported fields and throws ApiError for invalid payloads.
 *
 * @param {Object} body - The request body to validate.
 * @param {string[]} fields - Allowed field names for the entity type.
 * @returns {Object} A sanitized object containing only allowed fields.
 * @throws {ApiError} If body is not a plain object, contains unsupported
 *   fields, or has no supported fields provided.
 */
export function safePayload(body, fields) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw ApiError.badRequest("A JSON object is required");
  const result = {};
  const unsupported = Object.keys(body).filter(
    (key) => !fields.includes(key) && !IMPORT_METADATA.has(key),
  );
  if (unsupported.length)
    throw ApiError.badRequest(`Unsupported field: ${unsupported[0]}`);
  for (const key of fields)
    if (Object.hasOwn(body, key)) result[key] = body[key];
  if (!Object.keys(result).length)
    throw ApiError.badRequest("No supported fields provided");
  return result;
}

/**
 * Finds a record by ID, supporting both MongoDB ObjectIds and legacyId
 * strings. Prefers ObjectId lookup when the ID is a valid ObjectId.
 *
 * @param {import("mongoose").Model} model - The Mongoose model to query.
 * @param {string} id - The record ID (ObjectId or legacyId string).
 * @returns {Promise<import("mongoose").Document|null>} The found document or null.
 */
export async function findById(model, id) {
  const candidates = [{ legacyId: id }];
  if (mongoose.isValidObjectId(id)) candidates.unshift({ _id: id });
  return model.findOne({ $or: candidates }).select("+legacyId");
}

/**
 * Validates that a record ID parameter is a non-empty string of at most
 * 80 characters, either a valid MongoDB ObjectId or a legacyId-safe
 * alphanumeric string.
 *
 * @param {string} id - The record ID to validate.
 * @throws {ApiError} If the ID is invalid.
 */
export function validateRecordId(id) {
  if (
    typeof id !== "string" ||
    id.length > 80 ||
    (!mongoose.isValidObjectId(id) && !/^[A-Za-z0-9_-]{1,80}$/.test(id))
  ) {
    throw ApiError.badRequest("Invalid record ID");
  }
}

/**
 * Extracts all reference keys (legacyId, id, _id) from a record item,
 * deduplicated. Used for checking linked records before deletion.
 *
 * @param {Object} item - The record item to extract keys from.
 * @returns {string[]} An array of unique reference key strings.
 */
export function referenceKeys(item) {
  const keys = [];
  if (item?.legacyId) keys.push(String(item.legacyId));
  if (item?.id) keys.push(String(item.id));
  if (item?._id) keys.push(String(item._id));
  return Array.from(new Set(keys));
}
