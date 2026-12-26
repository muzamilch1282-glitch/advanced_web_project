import { useEffect, useState } from "react";
import { useContentStore } from "../store/content";
import axios from "axios";

const useGetTrendingContent = () => {
	const [trendingContent, setTrendingContent] = useState(null);
	const { contentType } = useContentStore();

	useEffect(() => {
		let cancelled = false;
		const getTrendingContent = async () => {
			try {
				const res = await axios.get(`/api/v1/${contentType}/trending`);
				if (!cancelled) {
					setTrendingContent(res.data.content);
				}
			} catch (error) {
				if (!cancelled) {
					setTrendingContent(null);
				}
			}
		};

		getTrendingContent();
		return () => {
			cancelled = true;
		};
	}, [contentType]);

	return { trendingContent };
};
export default useGetTrendingContent;
