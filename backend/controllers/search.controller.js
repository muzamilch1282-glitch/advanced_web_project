import { User } from "../models/user.model.js";
import { fetchFromTMDB } from "../services/tmdb.service.js";

async function performSearch(req, res, { endpoint, searchType, getImage, getTitle }) {
	const query = req.params.query?.trim();
	if (!query) {
		return res.status(400).json({ success: false, message: "Search query is required" });
	}

	try {
		const response = await fetchFromTMDB(
			`https://api.themoviedb.org/3/search/${endpoint}?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`
		);

		if (!response.results?.length) {
			return res.status(404).json({ success: false, message: "No results found" });
		}

		const topResult = response.results[0];
		const historyEntry = {
			id: topResult.id,
			image: getImage(topResult) || null,
			title: getTitle(topResult),
			searchType,
			createdAt: new Date(),
		};

		// Remove prior entry for the same item before appending so history stays unique.
		await User.findByIdAndUpdate(req.user._id, {
			$pull: { searchHistory: { id: topResult.id, searchType } },
		});
		await User.findByIdAndUpdate(req.user._id, {
			$push: { searchHistory: historyEntry },
		});

		res.status(200).json({ success: true, content: response.results });
	} catch (error) {
		console.log(`Error in search ${searchType} controller: `, error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export function searchPerson(req, res) {
	return performSearch(req, res, {
		endpoint: "person",
		searchType: "person",
		getImage: (item) => item.profile_path,
		getTitle: (item) => item.name,
	});
}

export function searchMovie(req, res) {
	return performSearch(req, res, {
		endpoint: "movie",
		searchType: "movie",
		getImage: (item) => item.poster_path,
		getTitle: (item) => item.title,
	});
}

export function searchTv(req, res) {
	return performSearch(req, res, {
		endpoint: "tv",
		searchType: "tv",
		getImage: (item) => item.poster_path,
		getTitle: (item) => item.name,
	});
}

export async function getSearchHistory(req, res) {
	try {
		res.status(200).json({ success: true, content: req.user.searchHistory });
	} catch (error) {
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function removeItemFromSearchHistory(req, res) {
	const id = parseInt(req.params.id, 10);
	const { type } = req.query;

	if (Number.isNaN(id)) {
		return res.status(400).json({ success: false, message: "Invalid history item ID" });
	}

	const pullFilter = type ? { id, searchType: type } : { id };

	try {
		await User.findByIdAndUpdate(req.user._id, {
			$pull: { searchHistory: pullFilter },
		});

		res.status(200).json({ success: true, message: "Item removed from search history" });
	} catch (error) {
		console.log("Error in removeItemFromSearchHistory controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function clearSearchHistory(req, res) {
	try {
		await User.findByIdAndUpdate(req.user._id, { $set: { searchHistory: [] } });
		res.status(200).json({ success: true, message: "Search history cleared" });
	} catch (error) {
		console.log("Error in clearSearchHistory controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}
