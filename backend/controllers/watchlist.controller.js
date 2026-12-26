import { User } from "../models/user.model.js";

const VALID_MEDIA_TYPES = new Set(["movie", "tv"]);

export async function getWatchlist(req, res) {
	try {
		res.status(200).json({ success: true, content: req.user.watchlist || [] });
	} catch (error) {
		console.log("Error in getWatchlist controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function addToWatchlist(req, res) {
	try {
		const id = Number(req.body.id);
		const { title, image, mediaType } = req.body;

		if (!Number.isInteger(id) || !title || !VALID_MEDIA_TYPES.has(mediaType)) {
			return res.status(400).json({ success: false, message: "Valid id, title, and mediaType are required" });
		}

		const item = {
			id,
			title: String(title),
			image: image || null,
			mediaType,
			addedAt: new Date(),
		};

		await User.findByIdAndUpdate(req.user._id, {
			$pull: { watchlist: { id, mediaType } },
		});
		const updatedUser = await User.findByIdAndUpdate(
			req.user._id,
			{ $push: { watchlist: item } },
			{ new: true }
		).select("-password");

		res.status(201).json({ success: true, content: updatedUser.watchlist });
	} catch (error) {
		console.log("Error in addToWatchlist controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function removeFromWatchlist(req, res) {
	try {
		const id = parseInt(req.params.id, 10);
		const { type } = req.query;

		if (Number.isNaN(id)) {
			return res.status(400).json({ success: false, message: "Invalid item ID" });
		}

		const pullFilter = VALID_MEDIA_TYPES.has(type) ? { id, mediaType: type } : { id };
		const updatedUser = await User.findByIdAndUpdate(
			req.user._id,
			{ $pull: { watchlist: pullFilter } },
			{ new: true }
		).select("-password");

		res.status(200).json({ success: true, content: updatedUser.watchlist });
	} catch (error) {
		console.log("Error in removeFromWatchlist controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}
