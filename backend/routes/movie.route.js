import express from "express";
import {
	discoverMoviesByGenre,
	getMovieCredits,
	getMovieDetails,
	getMovieGenres,
	getMoviesByCategory,
	getMovieTrailers,
	getSimilarMovies,
	getTrendingMovie,
} from "../controllers/movie.controller.js";

const router = express.Router();

router.get("/trending", getTrendingMovie);
router.get("/genres", getMovieGenres);
router.get("/discover/:genreId", discoverMoviesByGenre);
router.get("/:id/trailers", getMovieTrailers);
router.get("/:id/details", getMovieDetails);
router.get("/:id/credits", getMovieCredits);
router.get("/:id/similar", getSimilarMovies);
router.get("/:category", getMoviesByCategory);

export default router;
