import { useEffect, useRef, useState } from "react";
import { useContentStore } from "../store/content";
import axios from "axios";
import { Link } from "react-router-dom";
import { SMALL_IMG_BASE_URL } from "../utils/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MovieSlider = ({ category }) => {
	const { contentType } = useContentStore();
	const [content, setContent] = useState([]);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loadingMore, setLoadingMore] = useState(false);
	const [showArrows, setShowArrows] = useState(false);

	const sliderRef = useRef(null);

	const formattedCategoryName =
		category.replaceAll("_", " ")[0].toUpperCase() + category.replaceAll("_", " ").slice(1);
	const formattedContentType = contentType === "movie" ? "Movies" : "TV Shows";

	useEffect(() => {
		let cancelled = false;
		setPage(1);
		const getContent = async () => {
			try {
				const res = await axios.get(`/api/v1/${contentType}/${category}?page=1`);
				if (!cancelled) {
					setContent(res.data.content || []);
					setPage(res.data.page || 1);
					setTotalPages(res.data.totalPages || 1);
				}
			} catch (error) {
				if (!cancelled) {
					setContent([]);
				}
			}
		};

		getContent();
		return () => {
			cancelled = true;
		};
	}, [contentType, category]);

	const handleLoadMore = async () => {
		if (loadingMore || page >= totalPages) return;
		const nextPage = page + 1;
		setLoadingMore(true);
		try {
			const res = await axios.get(`/api/v1/${contentType}/${category}?page=${nextPage}`);
			const incoming = res.data.content || [];
			setContent((prev) => {
				const seen = new Set(prev.map((item) => item.id));
				return [...prev, ...incoming.filter((item) => !seen.has(item.id))];
			});
			setPage(res.data.page || nextPage);
			setTotalPages(res.data.totalPages || totalPages);
		} catch (error) {
			// Keep existing slider items
		} finally {
			setLoadingMore(false);
		}
	};

	const scrollLeft = () => {
		if (sliderRef.current) {
			sliderRef.current.scrollBy({ left: -sliderRef.current.offsetWidth, behavior: "smooth" });
		}
	};
	const scrollRight = () => {
		if (sliderRef.current) {
			sliderRef.current.scrollBy({ left: sliderRef.current.offsetWidth, behavior: "smooth" });
		}
	};

	return (
		<div
			className='bg-black text-white relative px-5 md:px-20'
			onMouseEnter={() => setShowArrows(true)}
			onMouseLeave={() => setShowArrows(false)}
		>
			<h2 className='mb-4 text-2xl font-bold'>
				{formattedCategoryName} {formattedContentType}
			</h2>

			<div className='flex space-x-4 overflow-x-scroll scrollbar-hide' ref={sliderRef}>
				{content.map((item) => {
					if (!item.backdrop_path) return null;
					return (
						<Link
							to={`/watch/${item.id}?type=${contentType}`}
							className='min-w-[250px] relative group'
							key={item.id}
						>
							<div className='rounded-lg overflow-hidden'>
								<img
									src={SMALL_IMG_BASE_URL + item.backdrop_path}
									alt={item.title || item.name || "Movie image"}
									className='transition-transform duration-300 ease-in-out group-hover:scale-125'
								/>
							</div>
							<p className='mt-2 text-center'>{item.title || item.name}</p>
						</Link>
					);
				})}
				{page < totalPages && (
					<button
						type='button'
						onClick={handleLoadMore}
						disabled={loadingMore}
						className='min-w-[160px] h-[140px] rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 flex items-center justify-center font-semibold text-sm shrink-0'
					>
						{loadingMore ? "Loading..." : "Load More +"}
					</button>
				)}
			</div>

			{showArrows && (
				<>
					<button
						className='absolute top-1/2 -translate-y-1/2 left-5 md:left-24 flex items-center justify-center
            size-12 rounded-full bg-black bg-opacity-50 hover:bg-opacity-75 text-white z-10
            '
						onClick={scrollLeft}
					>
						<ChevronLeft size={24} />
					</button>

					<button
						className='absolute top-1/2 -translate-y-1/2 right-5 md:right-24 flex items-center justify-center
            size-12 rounded-full bg-black bg-opacity-50 hover:bg-opacity-75 text-white z-10
            '
						onClick={scrollRight}
					>
						<ChevronRight size={24} />
					</button>
				</>
			)}
		</div>
	);
};
export default MovieSlider;
