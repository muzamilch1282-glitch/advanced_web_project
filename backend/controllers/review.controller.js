import { Review } from "../models/review.model.js";

const VALID_MEDIA_TYPES = new Set(["movie", "tv"]);

export async function getReviews(req, res) {
	try {
		const mediaId = parseInt(req.params.mediaId, 10);
		const { mediaType } = req.params;

		if (Number.isNaN(mediaId) || !VALID_MEDIA_TYPES.has(mediaType)) {
			return res.status(400).json({ success: false, message: "Invalid media type or ID" });
		}

		const reviews = await Review.find({ mediaId, mediaType }).sort({ updatedAt: -1 });
		res.status(200).json({ success: true, reviews });
	} catch (error) {
		console.log("Error in getReviews controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function upsertReview(req, res) {
	try {
		const mediaId = parseInt(req.params.mediaId, 10);
		const { mediaType } = req.params;
		const rating = Number(req.body.rating);
		const comment = req.body.comment?.trim();

		if (Number.isNaN(mediaId) || !VALID_MEDIA_TYPES.has(mediaType)) {
			return res.status(400).json({ success: false, message: "Invalid media type or ID" });
		}

		if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
			return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
		}

		if (!comment) {
			return res.status(400).json({ success: false, message: "Comment is required" });
		}

		const review = await Review.findOneAndUpdate(
			{ mediaId, mediaType, user: req.user._id },
			{
				mediaId,
				mediaType,
				user: req.user._id,
				username: req.user.username,
				userImage: req.user.image || "/avatar1.png",
				rating,
				comment,
			},
			{ new: true, upsert: true, runValidators: true }
		);

		res.status(200).json({ success: true, review });
	} catch (error) {
		console.log("Error in upsertReview controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function deleteReview(req, res) {
	try {
		const { reviewId } = req.params;
		const review = await Review.findById(reviewId);

		if (!review) {
			return res.status(404).json({ success: false, message: "Review not found" });
		}

		if (!review.user.equals(req.user._id)) {
			return res.status(403).json({ success: false, message: "Not authorized to delete this review" });
		}

		await review.deleteOne();
		res.status(200).json({ success: true, message: "Review deleted" });
	} catch (error) {
		console.log("Error in deleteReview controller: ", error.message);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}
