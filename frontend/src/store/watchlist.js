import axios from "axios";
import toast from "react-hot-toast";
import { create } from "zustand";

export const useWatchlistStore = create((set, get) => ({
	watchlist: [],
	isLoadingWatchlist: false,

	fetchWatchlist: async () => {
		set({ isLoadingWatchlist: true });
		try {
			const res = await axios.get("/api/v1/watchlist");
			set({ watchlist: res.data.content || [], isLoadingWatchlist: false });
		} catch (error) {
			set({ isLoadingWatchlist: false });
		}
	},

	isInWatchlist: (id, mediaType) => {
		const numericId = Number(id);
		return get().watchlist.some((item) => item.id === numericId && item.mediaType === mediaType);
	},

	toggleWatchlist: async ({ id, title, image, mediaType }) => {
		const numericId = Number(id);
		const exists = get().isInWatchlist(numericId, mediaType);

		try {
			if (exists) {
				const res = await axios.delete(
					`/api/v1/watchlist/${numericId}?type=${encodeURIComponent(mediaType)}`
				);
				set({ watchlist: res.data.content || [] });
				toast.success("Removed from My List");
			} else {
				const res = await axios.post("/api/v1/watchlist", {
					id: numericId,
					title,
					image,
					mediaType,
				});
				set({ watchlist: res.data.content || [] });
				toast.success("Added to My List");
			}
		} catch (error) {
			toast.error(error.response?.data?.message || "Failed to update My List");
		}
	},

	clearWatchlistState: () => set({ watchlist: [] }),
}));
