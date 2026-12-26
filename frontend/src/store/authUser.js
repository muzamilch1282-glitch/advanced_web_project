import axios from "axios";
import toast from "react-hot-toast";
import { create } from "zustand";
import { useWatchlistStore } from "./watchlist";

export const useAuthStore = create((set) => ({
	user: null,
	isSigningUp: false,
	isCheckingAuth: true,
	isLoggingOut: false,
	isLoggingIn: false,
	isGoogleLoggingIn: false,
	isUpdatingProfile: false,
	isUploadingAvatar: false,
	signup: async (credentials) => {
		set({ isSigningUp: true });
		try {
			const response = await axios.post("/api/v1/auth/signup", credentials);
			set({ user: response.data.user, isSigningUp: false });
			useWatchlistStore.setState({ watchlist: response.data.user?.watchlist || [] });
			toast.success("Account created successfully");
		} catch (error) {
			toast.error(error.response?.data?.message || "Signup failed");
			set({ isSigningUp: false, user: null });
		}
	},
	login: async (credentials) => {
		set({ isLoggingIn: true });
		try {
			const response = await axios.post("/api/v1/auth/login", credentials);
			set({ user: response.data.user, isLoggingIn: false });
			useWatchlistStore.setState({ watchlist: response.data.user?.watchlist || [] });
		} catch (error) {
			set({ isLoggingIn: false, user: null });
			toast.error(error.response?.data?.message || "Login failed");
		}
	},
	googleLogin: async (credential) => {
		set({ isGoogleLoggingIn: true });
		try {
			const response = await axios.post("/api/v1/auth/google", { credential });
			set({ user: response.data.user, isGoogleLoggingIn: false });
			useWatchlistStore.setState({ watchlist: response.data.user?.watchlist || [] });
			toast.success("Signed in with Google");
		} catch (error) {
			set({ isGoogleLoggingIn: false, user: null });
			toast.error(error.response?.data?.message || "Google sign-in failed");
		}
	},
	logout: async () => {
		set({ isLoggingOut: true });
		try {
			await axios.post("/api/v1/auth/logout");
			set({ user: null, isLoggingOut: false });
			useWatchlistStore.getState().clearWatchlistState();
			toast.success("Logged out successfully");
		} catch (error) {
			set({ isLoggingOut: false });
			toast.error(error.response?.data?.message || "Logout failed");
		}
	},
	authCheck: async () => {
		set({ isCheckingAuth: true });
		try {
			const response = await axios.get("/api/v1/auth/authCheck");
			set({ user: response.data.user, isCheckingAuth: false });
			useWatchlistStore.setState({ watchlist: response.data.user?.watchlist || [] });
		} catch (error) {
			set({ isCheckingAuth: false, user: null });
		}
	},
	updateProfile: async (payload) => {
		set({ isUpdatingProfile: true });
		try {
			const response = await axios.put("/api/v1/auth/profile", payload);
			set({ user: response.data.user, isUpdatingProfile: false });
			toast.success("Profile updated successfully");
			return true;
		} catch (error) {
			set({ isUpdatingProfile: false });
			toast.error(error.response?.data?.message || "Failed to update profile");
			return false;
		}
	},
	uploadAvatar: async (file) => {
		set({ isUploadingAvatar: true });
		try {
			const formData = new FormData();
			formData.append("avatar", file);
			const response = await axios.post("/api/v1/auth/profile/avatar", formData, {
				headers: { "Content-Type": "multipart/form-data" },
			});
			set({ user: response.data.user, isUploadingAvatar: false });
			toast.success("Profile photo uploaded");
			return response.data.user.image;
		} catch (error) {
			set({ isUploadingAvatar: false });
			toast.error(error.response?.data?.message || "Failed to upload photo");
			return null;
		}
	},
}));
