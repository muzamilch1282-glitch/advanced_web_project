import { createMediaControllers } from "../services/tmdb.service.js";

const movieControllers = createMediaControllers("movie");

export const getTrendingMovie = movieControllers.getTrending;
export const getMovieTrailers = movieControllers.getTrailers;
export const getMovieDetails = movieControllers.getDetails;
export const getMovieCredits = movieControllers.getCredits;
export const getSimilarMovies = movieControllers.getSimilar;
export const getMovieGenres = movieControllers.getGenres;
export const discoverMoviesByGenre = movieControllers.discoverByGenre;
export const getMoviesByCategory = movieControllers.getByCategory;
