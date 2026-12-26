import mongoose from "mongoose";

const userSchema = mongoose.Schema({
	username: {
		type: String,
		required: true,
		unique: true,
	},
	email: {
		type: String,
		required: true,
		unique: true,
	},
	password: {
		type: String,
		required: function () {
			return !this.googleId;
		},
	},
	googleId: {
		type: String,
		unique: true,
		sparse: true,
	},
	authProvider: {
		type: String,
		enum: ["local", "google"],
		default: "local",
	},
	image: {
		type: String,
		default: "",
	},
	searchHistory: {
		type: Array,
		default: [],
	},
	watchlist: {
		type: Array,
		default: [],
	},
});

export const User = mongoose.model("User", userSchema);
