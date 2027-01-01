import { protect, requirePermission } from "../middleware/auth.middleware.js";
import { ADMIN_PERMISSIONS } from "../config/admin-permissions.js";
import { getPagination, paginationFields } from "../utils/pagination.js";
import { buildCaseInsensitiveSearch } from "../utils/query.js";
import { Router } from "express";
import { rateLimit } from "../middleware/rateLimit.middleware.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { sendNewsletterConfirmation } from "../services/email.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { email } from "../validators/helpers.js";

const router = Router();

router.get("/subscribers", protect, requirePermission(ADMIN_PERMISSIONS.contactsRead), asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const matches = buildCaseInsensitiveSearch(req.query.search, ["email"]);
  const filter = matches ? { $or: matches } : {};
  const [data, total] = await Promise.all([
    NewsletterSubscriber.find(filter).select("email createdAt").sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    NewsletterSubscriber.countDocuments(filter),
  ]);
  res.set("Cache-Control", "no-store").json({ success: true, data, ...paginationFields(total, page, limit) });
}));

router.post("/subscribe", rateLimit({ scope: "newsletter", max: 5 }), asyncHandler(async (req, res) => {
  const address = email(req.body?.email);
  if (!/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+@[a-z0-9.-]+$/i.test(address)
      || address.includes("..") || address.startsWith(".") || address.includes(".@")
      || address.split("@")[1].split(".").some((part) => !part || part.startsWith("-") || part.endsWith("-"))) {
    throw ApiError.badRequest("Enter a valid email address.");
  }
  try {
    await NewsletterSubscriber.create({ email: address });
  } catch (error) {
    if (error.code !== 11000) throw error;
    return res.json({ success: true, sent: false, message: "This email is already subscribed." });
  }

  const { sent } = await sendNewsletterConfirmation(address).catch(() => ({ sent: false }));
  res.status(201).json({
    success: true,
    sent,
    message: sent ? "Thank you for subscribing!" : "Subscription saved. We couldn't send a confirmation email.",
  });
}));

export default router;
