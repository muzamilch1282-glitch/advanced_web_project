import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
	{
		mediaId: {
			type: Number,
			required: true,
		},
		mediaType: {
			type: String,
			enum: ["movie", "tv"],
			required: true,
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		username: {
			type: String,
			required: true,
		},
		userImage: {
			type: String,
			default: "/avatar1.png",
		},
		rating: {
			type: Number,
			required: true,
			min: 1,
			max: 5,
		},
		comment: {
			type: String,
			required: true,
			trim: true,
			maxlength: 500,
		},
	},
	{ timestamps: true }
);

reviewSchema.index({ mediaType: 1, mediaId: 1, user: 1 }, { unique: true });

export const Review = mongoose.model("Review", reviewSchema);
