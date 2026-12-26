import express from "express";
import {
	discoverTvsByGenre,
	getSimilarTvs,
	getTrendingTv,
	getTvCredits,
	getTvDetails,
	getTvGenres,
	getTvsByCategory,
	getTvTrailers,
} from "../controllers/tv.controller.js";

const router = express.Router();

router.get("/trending", getTrendingTv);
router.get("/genres", getTvGenres);
router.get("/discover/:genreId", discoverTvsByGenre);
router.get("/:id/trailers", getTvTrailers);
router.get("/:id/details", getTvDetails);
router.get("/:id/credits", getTvCredits);
router.get("/:id/similar", getSimilarTvs);
router.get("/:category", getTvsByCategory);

export default router;
