import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authUser";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const hasGoogleClientId = Boolean(googleClientId && !googleClientId.startsWith("your_"));

const GoogleAuthButton = () => {
	const { googleLogin } = useAuthStore();

	return (
		<div className='space-y-4'>
			<div className='flex items-center gap-3'>
				<div className='h-px flex-1 bg-gray-700' />
				<span className='text-xs uppercase text-gray-400'>or</span>
				<div className='h-px flex-1 bg-gray-700' />
			</div>

			{hasGoogleClientId ? (
				<div className='flex justify-center'>
					<GoogleLogin
						onSuccess={(credentialResponse) => {
							if (credentialResponse?.credential) {
								googleLogin(credentialResponse.credential);
							} else {
								toast.error("Google did not return a credential");
							}
						}}
						onError={() => toast.error("Google Sign-In failed")}
						theme='filled_black'
						size='large'
						text='continue_with'
					/>
				</div>
			) : (
				<button
					type='button'
					onClick={() =>
						toast.error("Add GOOGLE_CLIENT_ID & VITE_GOOGLE_CLIENT_ID in .env to enable Google Login")
					}
					className='w-full py-2 px-4 bg-white text-gray-900 font-semibold rounded-md hover:bg-gray-100 flex items-center justify-center gap-2 transition'
				>
					<span>Continue with Google</span>
				</button>
			)}
		</div>
	);
};

export default GoogleAuthButton;
