import { create } from "zustand";

const initialContentType = sessionStorage.getItem("contentType") || "movie";

export const useContentStore = create((set) => ({
	contentType: initialContentType,
	setContentType: (type) => {
		sessionStorage.setItem("contentType", type);
		set({ contentType: type });
	},
}));
