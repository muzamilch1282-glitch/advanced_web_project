import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuthStore } from "../store/authUser";

const AVATAR_OPTIONS = ["/avatar1.png", "/avatar2.png", "/avatar3.png"];

const ProfilePage = () => {
	const { user, isUpdatingProfile, isUploadingAvatar, updateProfile, uploadAvatar } = useAuthStore();
	const [username, setUsername] = useState(user?.username || "");
	const [image, setImage] = useState(user?.image || "/avatar1.png");
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const fileInputRef = useRef(null);

	const handleFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (file.size > 2 * 1024 * 1024) {
			toast.error("Please choose an image 2MB or smaller");
			return;
		}
		const uploadedUrl = await uploadAvatar(file);
		if (uploadedUrl) {
			setImage(uploadedUrl);
		}
		e.target.value = "";
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const payload = { username, image };
		if (newPassword) {
			if (user?.hasPassword) {
				payload.currentPassword = currentPassword;
			}
			payload.newPassword = newPassword;
		}
		const ok = await updateProfile(payload);
		if (ok) {
			setCurrentPassword("");
			setNewPassword("");
		}
	};

	return (
		<div className='bg-black text-white min-h-screen'>
			<Navbar />

			<div className='max-w-xl mx-auto px-4 py-10'>
				<h1 className='text-3xl font-bold mb-6'>Profile Settings</h1>

				<form
					onSubmit={handleSubmit}
					className='bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-6'
				>
					<div>
						<label className='block text-sm font-medium text-gray-300 mb-3'>Profile Picture (DP)</label>

						<div className='flex items-center gap-4 mb-4'>
							<img
								src={image || "/avatar1.png"}
								alt='Current profile'
								referrerPolicy='no-referrer'
								className='size-20 rounded-full object-cover border-2 border-red-600 bg-gray-800'
							/>
							<div>
								<input
									ref={fileInputRef}
									type='file'
									accept='image/png,image/jpeg,image/webp,image/gif'
									onChange={handleFileChange}
									className='hidden'
								/>
								<button
									type='button'
									onClick={() => fileInputRef.current?.click()}
									disabled={isUploadingAvatar}
									className='bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 disabled:opacity-50'
								>
									<Upload className='size-4' />
									{isUploadingAvatar ? "Uploading..." : "Upload Custom Photo"}
								</button>
								<p className='text-xs text-gray-400 mt-1'>JPG, PNG, WEBP or GIF (max 2MB)</p>
							</div>
						</div>

						<p className='text-xs text-gray-400 mb-2'>Or choose a preset avatar:</p>
						<div className='flex gap-4'>
							{AVATAR_OPTIONS.map((avatarPath) => (
								<button
									key={avatarPath}
									type='button'
									onClick={() => setImage(avatarPath)}
									className={`rounded-md p-1 border-2 transition ${
										image === avatarPath ? "border-red-600 scale-105" : "border-transparent opacity-70"
									}`}
								>
									<img src={avatarPath} alt='Avatar option' className='size-14 rounded object-cover' />
								</button>
							))}
						</div>
					</div>

					<div>
						<label className='block text-sm font-medium text-gray-300 mb-1'>Email</label>
						<input
							type='email'
							value={user?.email || ""}
							disabled
							className='w-full px-3 py-2 rounded bg-gray-800 text-gray-400 border border-gray-700 cursor-not-allowed'
						/>
					</div>

					<div>
						<label htmlFor='profile-username' className='block text-sm font-medium text-gray-300 mb-1'>
							Username
						</label>
						<input
							id='profile-username'
							type='text'
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							className='w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-600'
						/>
					</div>

					<div className='border-t border-gray-800 pt-5 space-y-4'>
						<h2 className='text-lg font-semibold text-gray-200'>
							{user?.hasPassword ? "Change Password (Optional)" : "Set Local Password (Optional)"}
						</h2>
						{user?.hasPassword && (
							<div>
								<label htmlFor='current-password' className='block text-sm font-medium text-gray-300 mb-1'>
									Current Password
								</label>
								<input
									id='current-password'
									type='password'
									value={currentPassword}
									onChange={(e) => setCurrentPassword(e.target.value)}
									placeholder='Enter current password'
									className='w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-600'
								/>
							</div>
						)}
						<div>
							<label htmlFor='new-password' className='block text-sm font-medium text-gray-300 mb-1'>
								New Password
							</label>
							<input
								id='new-password'
								type='password'
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								placeholder='At least 6 characters'
								className='w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-600'
							/>
						</div>
					</div>

					<button
						type='submit'
						disabled={isUpdatingProfile}
						className='w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded font-semibold transition'
					>
						{isUpdatingProfile ? "Saving..." : "Save Changes"}
					</button>
				</form>
			</div>
		</div>
	);
};

export default ProfilePage;
