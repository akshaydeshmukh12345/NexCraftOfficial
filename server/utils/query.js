/**
 * Query-string helpers.
 *
 * Every value that reaches MongoDB passes through these helpers first to
 * sanitize untrusted input:
 * - safeString: trims a value or returns empty string.
 * - escapeRegex: escapes regex special characters.
 * - pickAllowed: returns a value only when it is one of the allowed strings.
 * - buildCaseInsensitiveSearch: builds a $or array of regex matches for
 *   case-insensitive search across multiple fields.
 */

export function safeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Only returns the value when it is one of the allowed strings.
export function pickAllowed(value, allowed) {
  const clean = safeString(value).toLowerCase();
  return allowed.includes(clean) ? clean : "";
}

export function buildCaseInsensitiveSearch(search, fields) {
  const clean = safeString(search);

  if (!clean) {
    return null;
  }

  const pattern = new RegExp(escapeRegex(clean), "i");
  return fields.map((field) => ({ [field]: pattern }));
}
