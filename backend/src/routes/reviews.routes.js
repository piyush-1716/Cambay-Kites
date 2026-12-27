/**
 * backend/src/routes/reviews.routes.js
 */

import { Router } from "express";
import { generalLimiter } from "../middleware/rateLimiter.js";
import {
  getReviews,
  submitReview,
  checkEligibility,
} from "../controllers/reviews.controller.js";

const router = Router();

// GET /api/reviews/eligibility/:productId — check verified purchase eligibility
router.get("/eligibility/:productId", generalLimiter, checkEligibility);

// GET /api/reviews/:productId — public paginated reviews
router.get("/:productId", generalLimiter, getReviews);

// POST /api/reviews — verified customer review submission
router.post("/", generalLimiter, submitReview);

export default router;
