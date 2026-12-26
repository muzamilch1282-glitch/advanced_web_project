import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useContentStore } from "../store/content";
import { useWatchlistStore } from "../store/watchlist";
import { useAuthStore } from "../store/authUser";
import axios from "axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { Check, ChevronLeft, ChevronRight, Plus, Star, Trash2 } from "lucide-react";
import ReactPlayer from "react-player";
import { ORIGINAL_IMG_BASE_URL, SMALL_IMG_BASE_URL } from "../utils/constants";
import { formatReleaseDate } from "../utils/dateFunction";
import WatchPageSkeleton from "../components/skeletons/WatchPageSkeleton";

const WatchPage = () => {
	const { id } = useParams();
	const [searchParams] = useSearchParams();
	const [trailers, setTrailers] = useState([]);
	const [currentTrailerIdx, setCurrentTrailerIdx] = useState(0);
	const [loading, setLoading] = useState(true);
	const [content, setContent] = useState({});
	const [similarContent, setSimilarContent] = useState([]);
	const [cast, setCast] = useState([]);
	const [reviews, setReviews] = useState([]);
	const [rating, setRating] = useState(5);
	const [comment, setComment] = useState("");
	const [submittingReview, setSubmittingReview] = useState(false);

	const { contentType } = useContentStore();
	const { watchlist, toggleWatchlist } = useWatchlistStore();
	const { user } = useAuthStore();

	const typeParam = searchParams.get("type");
	const activeContentType = typeParam === "movie" || typeParam === "tv" ? typeParam : contentType;

	const sliderRef = useRef(null);

	useEffect(() => {
		let cancelled = false;
		setCurrentTrailerIdx(0);
		setTrailers([]);

		const getTrailers = async () => {
			try {
				const res = await axios.get(`/api/v1/${activeContentType}/${id}/trailers`);
				if (!cancelled) setTrailers(res.data.trailers || []);
			} catch (error) {
				if (!cancelled) setTrailers([]);
			}
		};

		getTrailers();
		return () => {
			cancelled = true;
		};
	}, [activeContentType, id]);

	useEffect(() => {
		let cancelled = false;
		setSimilarContent([]);

		const getSimilarContent = async () => {
			try {
				const res = await axios.get(`/api/v1/${activeContentType}/${id}/similar`);
				if (!cancelled) setSimilarContent(res.data.similar || []);
			} catch (error) {
				if (!cancelled) setSimilarContent([]);
			}
		};

		getSimilarContent();
		return () => {
			cancelled = true;
		};
	}, [activeContentType, id]);

	useEffect(() => {
		let cancelled = false;
		setCast([]);

		const getCredits = async () => {
			try {
				const res = await axios.get(`/api/v1/${activeContentType}/${id}/credits`);
				if (!cancelled) setCast(res.data.cast || []);
			} catch (error) {
				if (!cancelled) setCast([]);
			}
		};

		getCredits();
		return () => {
			cancelled = true;
		};
	}, [activeContentType, id]);

	useEffect(() => {
		let cancelled = false;
		setReviews([]);

		const getReviews = async () => {
			try {
				const res = await axios.get(`/api/v1/reviews/${activeContentType}/${id}`);
				if (!cancelled) setReviews(res.data.reviews || []);
			} catch (error) {
				if (!cancelled) setReviews([]);
			}
		};

		getReviews();
		return () => {
			cancelled = true;
		};
	}, [activeContentType, id]);

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setContent({});

		const getContentDetails = async () => {
			try {
				const res = await axios.get(`/api/v1/${activeContentType}/${id}/details`);
				if (!cancelled) setContent(res.data.content);
			} catch (error) {
				if (!cancelled) setContent(null);
			} finally {
				if (!cancelled) setLoading(false);
			}
		};

		getContentDetails();
		return () => {
			cancelled = true;
		};
	}, [activeContentType, id]);

	const handleNext = () => {
		if (currentTrailerIdx < trailers.length - 1) setCurrentTrailerIdx(currentTrailerIdx + 1);
	};
	const handlePrev = () => {
		if (currentTrailerIdx > 0) setCurrentTrailerIdx(currentTrailerIdx - 1);
	};

	const scrollLeft = () => {
		if (sliderRef.current) sliderRef.current.scrollBy({ left: -sliderRef.current.offsetWidth, behavior: "smooth" });
	};
	const scrollRight = () => {
		if (sliderRef.current) sliderRef.current.scrollBy({ left: sliderRef.current.offsetWidth, behavior: "smooth" });
	};

	const handleReviewSubmit = async (e) => {
		e.preventDefault();
		if (!comment.trim()) {
			toast.error("Please write a review comment");
			return;
		}
		setSubmittingReview(true);
		try {
			const res = await axios.post(`/api/v1/reviews/${activeContentType}/${id}`, {
				rating,
				comment: comment.trim(),
			});
			const saved = res.data.review;
			setReviews((prev) => [saved, ...prev.filter((r) => r._id !== saved._id)]);
			setComment("");
			toast.success("Review saved");
		} catch (error) {
			toast.error(error.response?.data?.message || "Failed to save review");
		} finally {
			setSubmittingReview(false);
		}
	};

	const handleDeleteReview = async (reviewId) => {
		try {
			await axios.delete(`/api/v1/reviews/${reviewId}`);
			setReviews((prev) => prev.filter((r) => r._id !== reviewId));
			toast.success("Review deleted");
		} catch (error) {
			toast.error(error.response?.data?.message || "Failed to delete review");
		}
	};

	if (loading)
		return (
			<div className='min-h-screen bg-black p-10'>
				<WatchPageSkeleton />
			</div>
		);

	if (!content) {
		return (
			<div className='bg-black text-white h-screen'>
				<div className='max-w-6xl mx-auto'>
					<Navbar />
					<div className='text-center mx-auto px-4 py-8 h-full mt-40'>
						<h2 className='text-2xl sm:text-5xl font-bold text-balance'>Content not found 😥</h2>
					</div>
				</div>
			</div>
		);
	}

	const releaseDate = content?.release_date || content?.first_air_date;
	const activeTrailer = trailers[currentTrailerIdx];
	const inWatchlist = watchlist.some(
		(item) => item.id === content.id && item.mediaType === activeContentType
	);
	const runtimeLabel = content?.runtime
		? `${content.runtime} min`
		: content?.number_of_seasons
		? `${content.number_of_seasons} Season${content.number_of_seasons > 1 ? "s" : ""}`
		: null;

	return (
		<div className='bg-black min-h-screen text-white'>
			<div className='mx-auto container px-4 py-8 h-full'>
				<Navbar />

				{trailers.length > 0 && (
					<div className='flex justify-between items-center mb-4'>
						<button
							className={`
							bg-gray-500/70 hover:bg-gray-500 text-white py-2 px-4 rounded ${
								currentTrailerIdx === 0 ? "opacity-50 cursor-not-allowed " : ""
							}
							`}
							disabled={currentTrailerIdx === 0}
							onClick={handlePrev}
						>
							<ChevronLeft size={24} />
						</button>

						<button
							className={`
							bg-gray-500/70 hover:bg-gray-500 text-white py-2 px-4 rounded ${
								currentTrailerIdx === trailers.length - 1 ? "opacity-50 cursor-not-allowed " : ""
							}
							`}
							disabled={currentTrailerIdx === trailers.length - 1}
							onClick={handleNext}
						>
							<ChevronRight size={24} />
						</button>
					</div>
				)}

				<div className='aspect-video mb-8 p-2 sm:px-10 md:px-32'>
					{activeTrailer && (
						<ReactPlayer
							controls={true}
							width={"100%"}
							height={"70vh"}
							className='mx-auto overflow-hidden rounded-lg'
							url={`https://www.youtube.com/watch?v=${activeTrailer.key}`}
						/>
					)}

					{trailers?.length === 0 && (
						<h2 className='text-xl text-center mt-5'>
							No trailers available for{" "}
							<span className='font-bold text-red-600'>{content?.title || content?.name}</span> 😥
						</h2>
					)}
				</div>

				{/* movie details */}
				<div className='flex flex-col md:flex-row items-center justify-between gap-20 max-w-6xl mx-auto'>
					<div className='mb-4 md:mb-0'>
						<h2 className='text-5xl font-bold text-balance'>{content?.title || content?.name}</h2>

						<div className='mt-3 flex flex-wrap items-center gap-3 text-lg'>
							<span>{releaseDate ? formatReleaseDate(releaseDate) : "N/A"}</span>
							<span>|</span>
							{content?.adult ? (
								<span className='text-red-600'>18+</span>
							) : (
								<span className='text-green-600'>PG-13</span>
							)}
							{runtimeLabel && (
								<>
									<span>|</span>
									<span className='text-gray-300'>{runtimeLabel}</span>
								</>
							)}
							{content?.vote_average > 0 && (
								<>
									<span>|</span>
									<span className='flex items-center gap-1 text-yellow-400'>
										<Star className='size-4 fill-yellow-400' />
										{content.vote_average.toFixed(1)}
									</span>
								</>
							)}
						</div>

						{content?.genres?.length > 0 && (
							<div className='flex flex-wrap gap-2 mt-3'>
								{content.genres.map((g) => (
									<span
										key={g.id}
										className='px-3 py-1 text-xs rounded-full bg-gray-800 border border-gray-700 text-gray-300'
									>
										{g.name}
									</span>
								))}
							</div>
						)}

						<p className='mt-4 text-lg'>{content?.overview}</p>

						<button
							type='button'
							onClick={() =>
								toggleWatchlist({
									id: content.id,
									title: content.title || content.name,
									image: content.backdrop_path || content.poster_path,
									mediaType: activeContentType,
								})
							}
							className='mt-5 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white py-2 px-4 rounded flex items-center'
						>
							{inWatchlist ? <Check className='size-5 mr-2 text-green-400' /> : <Plus className='size-5 mr-2' />}
							{inWatchlist ? "In My List" : "Add to My List"}
						</button>
					</div>
					{content?.poster_path && (
						<img
							src={ORIGINAL_IMG_BASE_URL + content.poster_path}
							alt='Poster image'
							className='max-h-[600px] rounded-md'
						/>
					)}
				</div>

				{/* top cast */}
				{cast.length > 0 && (
					<div className='mt-12 max-w-6xl mx-auto'>
						<h3 className='text-2xl font-bold mb-4'>Top Cast</h3>
						<div className='flex overflow-x-scroll scrollbar-hide gap-4 pb-2'>
							{cast.map((member) => (
								<div key={member.id} className='w-32 flex-none text-center'>
									<img
										src={
											member.profile_path
												? SMALL_IMG_BASE_URL + member.profile_path
												: "/avatar1.png"
										}
										alt={member.name}
										className='w-32 h-40 object-cover rounded-md bg-gray-800'
									/>
									<p className='mt-2 text-sm font-semibold truncate'>{member.name}</p>
									{member.character && (
										<p className='text-xs text-gray-400 truncate'>{member.character}</p>
									)}
								</div>
							))}
						</div>
					</div>
				)}

				{/* user reviews */}
				<div className='mt-12 max-w-5xl mx-auto'>
					<h3 className='text-2xl font-bold mb-4'>User Reviews ({reviews.length})</h3>

					<form
						onSubmit={handleReviewSubmit}
						className='bg-gray-900 border border-gray-800 rounded-lg p-4 mb-6 space-y-3'
					>
						<div className='flex items-center gap-2'>
							<span className='text-sm text-gray-300 mr-2'>Your Rating:</span>
							{[1, 2, 3, 4, 5].map((value) => (
								<button
									key={value}
									type='button'
									onClick={() => setRating(value)}
									className='focus:outline-none'
								>
									<Star
										className={`size-5 ${
											value <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
										}`}
									/>
								</button>
							))}
						</div>
						<textarea
							value={comment}
							onChange={(e) => setComment(e.target.value)}
							placeholder='Write your review...'
							rows={3}
							maxLength={500}
							className='w-full p-2.5 rounded bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-600'
						/>
						<button
							type='submit'
							disabled={submittingReview}
							className='bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-5 py-2 rounded font-semibold text-sm'
						>
							{submittingReview ? "Posting..." : "Post Review"}
						</button>
					</form>

					{reviews.length === 0 ? (
						<p className='text-gray-400 text-sm'>No reviews yet. Be the first to review!</p>
					) : (
						<div className='space-y-3'>
							{reviews.map((review) => (
								<div
									key={review._id}
									className='bg-gray-900 border border-gray-800 rounded-lg p-4 flex items-start justify-between gap-4'
								>
									<div className='flex items-start gap-3'>
										<img
											src={review.userImage || "/avatar1.png"}
											alt={review.username}
											referrerPolicy='no-referrer'
											className='size-10 rounded object-cover'
										/>
										<div>
											<div className='flex items-center gap-2'>
												<span className='font-semibold'>{review.username}</span>
												<span className='flex items-center text-yellow-400 text-sm'>
													<Star className='size-4 fill-yellow-400 mr-1' />
													{review.rating}/5
												</span>
											</div>
											<p className='text-gray-300 mt-1 text-sm'>{review.comment}</p>
										</div>
									</div>
									{user?._id === review.user && (
										<button
											type='button'
											onClick={() => handleDeleteReview(review._id)}
											title='Delete review'
											className='text-gray-400 hover:text-red-500'
										>
											<Trash2 className='size-4' />
										</button>
									)}
								</div>
							))}
						</div>
					)}
				</div>

				{similarContent.length > 0 && (
					<div className='mt-12 max-w-5xl mx-auto relative'>
						<h3 className='text-3xl font-bold mb-4'>Similar Movies/Tv Show</h3>

						<div className='flex overflow-x-scroll scrollbar-hide gap-4 pb-4 group' ref={sliderRef}>
							{similarContent.map((item) => {
								if (!item.poster_path) return null;
								return (
									<Link
										key={item.id}
										to={`/watch/${item.id}?type=${activeContentType}`}
										className='w-52 flex-none'
									>
										<img
											src={SMALL_IMG_BASE_URL + item.poster_path}
											alt={item.title || item.name || "Poster path"}
											className='w-full h-auto rounded-md'
										/>
										<h4 className='mt-2 text-lg font-semibold'>{item.title || item.name}</h4>
									</Link>
								);
							})}

							<ChevronRight
								className='absolute top-1/2 -translate-y-1/2 right-2 w-8 h-8
										opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer
										 bg-red-600 text-white rounded-full'
								onClick={scrollRight}
							/>
							<ChevronLeft
								className='absolute top-1/2 -translate-y-1/2 left-2 w-8 h-8 opacity-0 
								group-hover:opacity-100 transition-all duration-300 cursor-pointer bg-red-600 
								text-white rounded-full'
								onClick={scrollLeft}
							/>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};
export default WatchPage;
