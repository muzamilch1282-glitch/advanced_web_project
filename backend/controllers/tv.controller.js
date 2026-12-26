import { createMediaControllers } from "../services/tmdb.service.js";

const tvControllers = createMediaControllers("tv");

export const getTrendingTv = tvControllers.getTrending;
export const getTvTrailers = tvControllers.getTrailers;
export const getTvDetails = tvControllers.getDetails;
export const getTvCredits = tvControllers.getCredits;
export const getSimilarTvs = tvControllers.getSimilar;
export const getTvGenres = tvControllers.getGenres;
export const discoverTvsByGenre = tvControllers.discoverByGenre;
export const getTvsByCategory = tvControllers.getByCategory;
