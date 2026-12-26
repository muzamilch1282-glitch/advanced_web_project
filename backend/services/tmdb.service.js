import axios from "axios";
import { ENV_VARS } from "../config/envVars.js";

export const fetchFromTMDB = async (url) => {
	const options = {
		headers: {
			accept: "application/json",
			Authorization: "Bearer " + ENV_VARS.TMDB_API_KEY,
		},
	};

	const response = await axios.get(url, options);

	return response.data;
};

export const handleTMDBError = (res, error) => {
	if (error.response?.status === 404) {
		return res.status(404).json({ success: false, message: "Content not found" });
	}

	return res.status(500).json({ success: false, message: "Internal Server Error" });
};

/**
 * Creates shared TMDB route handlers for either "movie" or "tv".
 */
export const createMediaControllers = (mediaType) => ({
	getTrending: async (req, res) => {
		try {
			const data = await fetchFromTMDB(`https://api.themoviedb.org/3/trending/${mediaType}/day?language=en-US`);
			if (!data.results?.length) {
				return res.status(404).json({ success: false, message: "No trending content found" });
			}
			const randomItem = data.results[Math.floor(Math.random() * data.results.length)];
			res.json({ success: true, content: randomItem });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getTrailers: async (req, res) => {
		const { id } = req.params;
		try {
			const data = await fetchFromTMDB(`https://api.themoviedb.org/3/${mediaType}/${id}/videos?language=en-US`);
			res.json({ success: true, trailers: data.results });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getDetails: async (req, res) => {
		const { id } = req.params;
		try {
			const data = await fetchFromTMDB(`https://api.themoviedb.org/3/${mediaType}/${id}?language=en-US`);
			res.status(200).json({ success: true, content: data });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getCredits: async (req, res) => {
		const { id } = req.params;
		try {
			const data = await fetchFromTMDB(`https://api.themoviedb.org/3/${mediaType}/${id}/credits?language=en-US`);
			res.status(200).json({ success: true, cast: data.cast?.slice(0, 15) || [] });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getSimilar: async (req, res) => {
		const { id } = req.params;
		try {
			const data = await fetchFromTMDB(
				`https://api.themoviedb.org/3/${mediaType}/${id}/similar?language=en-US&page=1`
			);
			res.status(200).json({ success: true, similar: data.results });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getGenres: async (req, res) => {
		try {
			const data = await fetchFromTMDB(`https://api.themoviedb.org/3/genre/${mediaType}/list?language=en-US`);
			res.status(200).json({ success: true, genres: data.genres || [] });
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	discoverByGenre: async (req, res) => {
		const { genreId } = req.params;
		const page = Math.max(1, parseInt(req.query.page, 10) || 1);
		try {
			const data = await fetchFromTMDB(
				`https://api.themoviedb.org/3/discover/${mediaType}?with_genres=${encodeURIComponent(
					genreId
				)}&language=en-US&sort_by=popularity.desc&page=${page}`
			);
			res.status(200).json({
				success: true,
				content: data.results || [],
				page: data.page || page,
				totalPages: data.total_pages || 1,
			});
		} catch (error) {
			handleTMDBError(res, error);
		}
	},

	getByCategory: async (req, res) => {
		const { category } = req.params;
		const page = Math.max(1, parseInt(req.query.page, 10) || 1);
		try {
			const data = await fetchFromTMDB(
				`https://api.themoviedb.org/3/${mediaType}/${encodeURIComponent(category)}?language=en-US&page=${page}`
			);
			res.status(200).json({
				success: true,
				content: data.results || [],
				page: data.page || page,
				totalPages: data.total_pages || 1,
			});
		} catch (error) {
			handleTMDBError(res, error);
		}
	},
});
