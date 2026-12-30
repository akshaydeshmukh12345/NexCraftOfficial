import express from "express";

import { getPublicPrivacyPolicy } from "../controllers/privacyPolicy.controller.js";

const router = express.Router();

// Public: published privacy policy (or the unpublished placeholder state).
router.get("/", getPublicPrivacyPolicy);

export default router;
