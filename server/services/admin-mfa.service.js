import Admin from "../models/Admin.js";
import { effectiveAccountStatus } from "../config/admin-permissions.js";
import ApiError from "../utils/ApiError.js";

export function loginSecondFactor(adminUser) {
  const status = effectiveAccountStatus(adminUser);
  if (status !== "active") return { kind: "blocked", status };
  // Approved accounts complete login with email and password. SMS login
  // challenges have been removed; authentication is email-based only.
  return { kind: "complete" };
}
