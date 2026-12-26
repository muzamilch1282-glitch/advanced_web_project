import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { useWatchlistStore } from "../store/watchlist";
import { SMALL_IMG_BASE_URL } from "../utils/constants";

const MyListPage = () => {
	const { watchlist, isLoadingWatchlist, fetchWatchlist, toggleWatchlist } = useWatchlistStore();

	useEffect(() => {
		fetchWatchlist();
	}, [fetchWatchlist]);

	return (
		<div className='bg-black text-white min-h-screen'>
			<Navbar />

			<div className='max-w-6xl mx-auto px-4 py-8'>
				<h1 className='text-3xl font-bold mb-8'>My List</h1>

				{isLoadingWatchlist ? (
					<div className='flex justify-center items-center h-64'>
						<p className='text-gray-400 text-lg'>Loading your list...</p>
					</div>
				) : watchlist.length === 0 ? (
					<div className='flex flex-col justify-center items-center h-80 text-center'>
						<p className='text-xl mb-4'>Your list is empty</p>
						<Link to='/' className='bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded font-semibold'>
							Browse Movies & TV Shows
						</Link>
					</div>
				) : (
					<div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'>
						{watchlist.map((item) => (
							<div
								key={`${item.mediaType}-${item.id}`}
								className='bg-gray-900 rounded-lg overflow-hidden border border-gray-800 flex flex-col'
							>
								<Link to={`/watch/${item.id}?type=${item.mediaType}`} className='block group overflow-hidden'>
									<img
										src={item.image ? SMALL_IMG_BASE_URL + item.image : "/extraction.jpg"}
										alt={item.title}
										className='w-full h-44 object-cover transition-transform duration-300 group-hover:scale-105'
									/>
								</Link>
								<div className='p-3 flex items-center justify-between gap-2 mt-auto'>
									<div className='min-w-0'>
										<Link
											to={`/watch/${item.id}?type=${item.mediaType}`}
											className='font-semibold hover:underline block truncate'
										>
											{item.title}
										</Link>
										<span className='text-xs uppercase text-gray-400'>
											{item.mediaType === "tv" ? "TV Show" : "Movie"}
										</span>
									</div>
									<button
										type='button'
										onClick={() => toggleWatchlist(item)}
										title='Remove from My List'
										className='p-2 text-gray-400 hover:text-red-500 transition-colors'
									>
										<Trash2 className='size-5' />
									</button>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default MyListPage;
