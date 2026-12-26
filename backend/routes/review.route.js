import express from "express";
import { deleteReview, getReviews, upsertReview } from "../controllers/review.controller.js";

const router = express.Router();

router.get("/:mediaType/:mediaId", getReviews);
router.post("/:mediaType/:mediaId", upsertReview);
router.delete("/:reviewId", deleteReview);

export default router;
