import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { Check, Info, Play, Plus } from "lucide-react";
import useGetTrendingContent from "../../hooks/useGetTrendingContent";
import { MOVIE_CATEGORIES, ORIGINAL_IMG_BASE_URL, SMALL_IMG_BASE_URL, TV_CATEGORIES } from "../../utils/constants";
import { useContentStore } from "../../store/content";
import { useWatchlistStore } from "../../store/watchlist";
import MovieSlider from "../../components/MovieSlider";
import axios from "axios";
import { useEffect, useState } from "react";

const HomeScreen = () => {
	const { trendingContent } = useGetTrendingContent();
	const { contentType } = useContentStore();
	const { watchlist, toggleWatchlist } = useWatchlistStore();
	const [imgLoading, setImgLoading] = useState(true);
	const [genres, setGenres] = useState([]);
	const [selectedGenre, setSelectedGenre] = useState(null);
	const [genreItems, setGenreItems] = useState([]);
	const [genrePage, setGenrePage] = useState(1);
	const [genreTotalPages, setGenreTotalPages] = useState(1);
	const [loadingGenre, setLoadingGenre] = useState(false);

	useEffect(() => {
		setImgLoading(Boolean(trendingContent?.backdrop_path));
	}, [trendingContent?.backdrop_path]);

	useEffect(() => {
		let cancelled = false;
		setSelectedGenre(null);
		setGenreItems([]);

		const fetchGenres = async () => {
			try {
				const res = await axios.get(`/api/v1/${contentType}/genres`);
				if (!cancelled) {
					setGenres(res.data.genres || []);
				}
			} catch (error) {
				if (!cancelled) {
					setGenres([]);
				}
			}
		};

		fetchGenres();
		return () => {
			cancelled = true;
		};
	}, [contentType]);

	useEffect(() => {
		if (!selectedGenre) return;
		let cancelled = false;
		setLoadingGenre(true);

		const fetchByGenre = async () => {
			try {
				const res = await axios.get(
					`/api/v1/${contentType}/discover/${selectedGenre.id}?page=1`
				);
				if (!cancelled) {
					setGenreItems(res.data.content || []);
					setGenrePage(res.data.page || 1);
					setGenreTotalPages(res.data.totalPages || 1);
				}
			} catch (error) {
				if (!cancelled) {
					setGenreItems([]);
				}
			} finally {
				if (!cancelled) {
					setLoadingGenre(false);
				}
			}
		};

		fetchByGenre();
		return () => {
			cancelled = true;
		};
	}, [contentType, selectedGenre]);

	const handleLoadMoreGenre = async () => {
		if (!selectedGenre || loadingGenre || genrePage >= genreTotalPages) return;
		const nextPage = genrePage + 1;
		setLoadingGenre(true);
		try {
			const res = await axios.get(
				`/api/v1/${contentType}/discover/${selectedGenre.id}?page=${nextPage}`
			);
			const incoming = res.data.content || [];
			setGenreItems((prev) => {
				const seen = new Set(prev.map((item) => item.id));
				return [...prev, ...incoming.filter((item) => !seen.has(item.id))];
			});
			setGenrePage(res.data.page || nextPage);
			setGenreTotalPages(res.data.totalPages || genreTotalPages);
		} catch (error) {
			// Keep existing items on pagination error
		} finally {
			setLoadingGenre(false);
		}
	};

	if (!trendingContent)
		return (
			<div className='h-screen text-white relative'>
				<Navbar />
				<div className='absolute top-0 left-0 w-full h-full bg-black/70 flex items-center justify-center -z-10 shimmer' />
			</div>
		);

	const releaseYear =
		trendingContent?.release_date?.split("-")[0] ||
		trendingContent?.first_air_date?.split("-")[0] ||
		"N/A";
	const inWatchlist = watchlist.some(
		(item) => item.id === trendingContent?.id && item.mediaType === contentType
	);

	return (
		<>
			<div className='relative h-screen text-white '>
				<Navbar />

				{/* COOL OPTIMIZATION HACK FOR IMAGES */}
				{imgLoading && (
					<div className='absolute top-0 left-0 w-full h-full bg-black/70 flex items-center justify-center shimmer -z-10' />
				)}

				{trendingContent?.backdrop_path && (
					<img
						src={ORIGINAL_IMG_BASE_URL + trendingContent.backdrop_path}
						alt='Hero img'
						className='absolute top-0 left-0 w-full h-full object-cover -z-50'
						onLoad={() => setImgLoading(false)}
						onError={() => setImgLoading(false)}
					/>
				)}

				<div className='absolute top-0 left-0 w-full h-full bg-black/50 -z-50' aria-hidden='true' />

				<div className='absolute top-0 left-0 w-full h-full flex flex-col justify-center px-8 md:px-16 lg:px-32'>
					<div
						className='bg-gradient-to-b from-black via-transparent to-transparent 
					absolute w-full h-full top-0 left-0 -z-10'
					/>

					<div className='max-w-2xl'>
						<h1 className='mt-4 text-6xl font-extrabold text-balance'>
							{trendingContent?.title || trendingContent?.name}
						</h1>
						<p className='mt-2 text-lg'>
							{releaseYear} | {trendingContent?.adult ? "18+" : "PG-13"}
						</p>

						<p className='mt-4 text-lg'>
							{trendingContent?.overview?.length > 200
								? trendingContent.overview.slice(0, 200) + "..."
								: trendingContent?.overview}
						</p>
					</div>

					<div className='flex flex-wrap gap-3 mt-8'>
						<Link
							to={`/watch/${trendingContent?.id}?type=${contentType}`}
							className='bg-white hover:bg-white/80 text-black font-bold py-2 px-4 rounded flex items-center'
						>
							<Play className='size-6 mr-2 fill-black' />
							Play
						</Link>

						<Link
							to={`/watch/${trendingContent?.id}?type=${contentType}`}
							className='bg-gray-500/70 hover:bg-gray-500 text-white py-2 px-4 rounded flex items-center'
						>
							<Info className='size-6 mr-2' />
							More Info
						</Link>

						<button
							type='button'
							onClick={() =>
								toggleWatchlist({
									id: trendingContent.id,
									title: trendingContent.title || trendingContent.name,
									image: trendingContent.backdrop_path || trendingContent.poster_path,
									mediaType: contentType,
								})
							}
							className='bg-black/70 hover:bg-black/90 border border-gray-500 text-white py-2 px-4 rounded flex items-center'
						>
							{inWatchlist ? <Check className='size-5 mr-2 text-green-400' /> : <Plus className='size-5 mr-2' />}
							{inWatchlist ? "In My List" : "My List"}
						</button>
					</div>
				</div>
			</div>

			<div className='flex flex-col gap-10 bg-black py-10 text-white'>
				{genres.length > 0 && (
					<div className='px-5 md:px-20'>
						<div className='flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2'>
							<button
								type='button'
								onClick={() => setSelectedGenre(null)}
								className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition ${
									!selectedGenre ? "bg-red-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
								}`}
							>
								All
							</button>
							{genres.map((genre) => (
								<button
									key={genre.id}
									type='button'
									onClick={() => setSelectedGenre(genre)}
									className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition ${
										selectedGenre?.id === genre.id
											? "bg-red-600 text-white"
											: "bg-gray-800 hover:bg-gray-700 text-gray-200"
									}`}
								>
									{genre.name}
								</button>
							))}
						</div>
					</div>
				)}

				{selectedGenre ? (
					<div className='px-5 md:px-20'>
						<h2 className='mb-4 text-2xl font-bold'>
							{selectedGenre.name} {contentType === "movie" ? "Movies" : "TV Shows"}
						</h2>
						<div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4'>
							{genreItems.map((item) => {
								const imgPath = item.backdrop_path || item.poster_path;
								if (!imgPath) return null;
								return (
									<Link
										key={item.id}
										to={`/watch/${item.id}?type=${contentType}`}
										className='group'
									>
										<div className='rounded-lg overflow-hidden'>
											<img
												src={SMALL_IMG_BASE_URL + imgPath}
												alt={item.title || item.name}
												className='w-full h-40 object-cover transition-transform duration-300 group-hover:scale-110'
											/>
										</div>
										<p className='mt-2 text-sm text-center'>{item.title || item.name}</p>
									</Link>
								);
							})}
						</div>
						{genrePage < genreTotalPages && (
							<div className='flex justify-center mt-8'>
								<button
									type='button'
									onClick={handleLoadMoreGenre}
									disabled={loadingGenre}
									className='bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-2 rounded font-semibold'
								>
									{loadingGenre ? "Loading..." : "Load More"}
								</button>
							</div>
						)}
					</div>
				) : contentType === "movie" ? (
					MOVIE_CATEGORIES.map((category) => <MovieSlider key={category} category={category} />)
				) : (
					TV_CATEGORIES.map((category) => <MovieSlider key={category} category={category} />)
				)}
			</div>
		</>
	);
};
export default HomeScreen;
