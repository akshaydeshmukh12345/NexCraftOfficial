import express from "express";

import { privacy, terms } from "../controllers/privacyPolicy.controller.js";

const router = express.Router();

// Public: published privacy policy (or the unpublished placeholder state).
router.get("/", privacy.getPublic);

export const termsRoutes = express.Router();
termsRoutes.get("/", terms.getPublic);

export default router;
