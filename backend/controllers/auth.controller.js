import fs from "fs";
import path from "path";
import bcryptjs from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/user.model.js";
import { ENV_VARS } from "../config/envVars.js";
import { AVATAR_UPLOAD_DIR } from "../middleware/upload.js";
import { generateTokenAndSetCookie, getCookieOptions } from "../utils/generateToken.js";

const VALID_AVATARS = new Set(["/avatar1.png", "/avatar2.png", "/avatar3.png"]);
const PROFILE_PICS = ["/avatar1.png", "/avatar2.png", "/avatar3.png"];
const googleClient = new OAuth2Client();

function sanitizeUser(user) {
	return {
		...user._doc,
		password: "",
		hasPassword: Boolean(user.password),
	};
}

function deleteLocalAvatarIfOwned(imagePath) {
	if (!imagePath || !imagePath.startsWith("/uploads/avatars/")) return;
	const filename = path.basename(imagePath);
	const fullPath = path.join(AVATAR_UPLOAD_DIR, filename);
	fs.promises.unlink(fullPath).catch(() => {});
}

async function buildUniqueUsername(rawName, email) {
	const base = (rawName || email.split("@")[0] || "user")
		.toLowerCase()
		.replace(/[^a-z0-9_]/g, "")
		.slice(0, 18) || "user";

	if (!(await User.exists({ username: base }))) return base;

	for (let i = 0; i < 5; i++) {
		const candidate = `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
		if (!(await User.exists({ username: candidate }))) return candidate;
	}
	return `${base}_${Date.now().toString().slice(-6)}`;
}

export async function signup(req, res) {
	try {
		const { email, password, username } = req.body;

		if (!email || !password || !username) {
			return res.status(400).json({ success: false, message: "All fields are required" });
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!emailRegex.test(email)) {
			return res.status(400).json({ success: false, message: "Invalid email" });
		}

		if (password.length < 6) {
			return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
		}

		const existingUserByEmail = await User.findOne({ email: email });

		if (existingUserByEmail) {
			return res.status(400).json({ success: false, message: "Email already exists" });
		}

		const existingUserByUsername = await User.findOne({ username: username });

		if (existingUserByUsername) {
			return res.status(400).json({ success: false, message: "Username already exists" });
		}

		const salt = await bcryptjs.genSalt(10);
		const hashedPassword = await bcryptjs.hash(password, salt);

		const image = PROFILE_PICS[Math.floor(Math.random() * PROFILE_PICS.length)];

		const newUser = new User({
			email,
			password: hashedPassword,
			username,
			image,
			authProvider: "local",
		});

		await newUser.save();
		generateTokenAndSetCookie(newUser._id, res);

		res.status(201).json({
			success: true,
			user: sanitizeUser(newUser),
		});
	} catch (error) {
		console.log("Error in signup controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

export async function login(req, res) {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ success: false, message: "All fields are required" });
		}

		const user = await User.findOne({ email: email });
		if (!user) {
			return res.status(404).json({ success: false, message: "Invalid credentials" });
		}

		if (!user.password) {
			return res.status(400).json({
				success: false,
				message: "This account uses Google Sign-In. Please continue with Google.",
			});
		}

		const isPasswordCorrect = await bcryptjs.compare(password, user.password);

		if (!isPasswordCorrect) {
			return res.status(400).json({ success: false, message: "Invalid credentials" });
		}

		generateTokenAndSetCookie(user._id, res);

		res.status(200).json({
			success: true,
			user: sanitizeUser(user),
		});
	} catch (error) {
		console.log("Error in login controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

export async function googleAuth(req, res) {
	try {
		const { credential } = req.body;

		if (!ENV_VARS.GOOGLE_CLIENT_ID || ENV_VARS.GOOGLE_CLIENT_ID.startsWith("your_")) {
			return res.status(500).json({
				success: false,
				message: "Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID)",
			});
		}

		if (!credential) {
			return res.status(400).json({ success: false, message: "Google credential is required" });
		}

		const ticket = await googleClient.verifyIdToken({
			idToken: credential,
			audience: ENV_VARS.GOOGLE_CLIENT_ID,
		});
		const payload = ticket.getPayload();

		if (!payload?.email || !payload.email_verified) {
			return res.status(400).json({ success: false, message: "Google account email is not verified" });
		}

		let user = await User.findOne({
			$or: [{ googleId: payload.sub }, { email: payload.email }],
		});

		if (user) {
			if (!user.googleId) {
				user.googleId = payload.sub;
			}
			if (payload.picture && (!user.image || VALID_AVATARS.has(user.image))) {
				user.image = payload.picture;
			}
			await user.save();
		} else {
			const username = await buildUniqueUsername(payload.name, payload.email);
			user = new User({
				email: payload.email,
				username,
				googleId: payload.sub,
				authProvider: "google",
				image: payload.picture || PROFILE_PICS[0],
			});
			await user.save();
		}

		generateTokenAndSetCookie(user._id, res);

		res.status(200).json({
			success: true,
			user: sanitizeUser(user),
		});
	} catch (error) {
		console.log("Error in googleAuth controller", error.message);
		res.status(401).json({ success: false, message: "Google authentication failed" });
	}
}

export async function logout(req, res) {
	try {
		const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
		res.clearCookie("jwt-netflix", clearOptions);
		res.status(200).json({ success: true, message: "Logged out successfully" });
	} catch (error) {
		console.log("Error in logout controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

export async function authCheck(req, res) {
	try {
		const user = await User.findById(req.user._id);
		if (!user) {
			return res.status(404).json({ success: false, message: "User not found" });
		}
		res.status(200).json({ success: true, user: sanitizeUser(user) });
	} catch (error) {
		console.log("Error in authCheck controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

export async function uploadAvatar(req, res) {
	try {
		if (!req.file) {
			return res.status(400).json({ success: false, message: "Please select an image file" });
		}

		const user = await User.findById(req.user._id);
		if (!user) {
			return res.status(404).json({ success: false, message: "User not found" });
		}

		const previousImage = user.image;
		user.image = `/uploads/avatars/${req.file.filename}`;
		await user.save();

		deleteLocalAvatarIfOwned(previousImage);

		res.status(200).json({
			success: true,
			user: sanitizeUser(user),
		});
	} catch (error) {
		console.log("Error in uploadAvatar controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

export async function updateProfile(req, res) {
	try {
		const { username, image, currentPassword, newPassword } = req.body;
		const user = await User.findById(req.user._id);

		if (!user) {
			return res.status(404).json({ success: false, message: "User not found" });
		}

		if (username !== undefined) {
			const trimmedUsername = username.trim();
			if (!trimmedUsername) {
				return res.status(400).json({ success: false, message: "Username cannot be empty" });
			}
			if (trimmedUsername !== user.username) {
				const existingUser = await User.findOne({ username: trimmedUsername });
				if (existingUser) {
					return res.status(400).json({ success: false, message: "Username already exists" });
				}
				user.username = trimmedUsername;
			}
		}

		if (image !== undefined && image !== user.image) {
			if (!VALID_AVATARS.has(image)) {
				return res.status(400).json({ success: false, message: "Invalid avatar selection" });
			}
			deleteLocalAvatarIfOwned(user.image);
			user.image = image;
		}

		if (newPassword) {
			if (user.password) {
				if (!currentPassword) {
					return res.status(400).json({ success: false, message: "Current password is required" });
				}
				const isMatch = await bcryptjs.compare(currentPassword, user.password);
				if (!isMatch) {
					return res.status(400).json({ success: false, message: "Current password is incorrect" });
				}
			}
			if (newPassword.length < 6) {
				return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
			}
			const salt = await bcryptjs.genSalt(10);
			user.password = await bcryptjs.hash(newPassword, salt);
		}

		await user.save();

		res.status(200).json({
			success: true,
			user: sanitizeUser(user),
		});
	} catch (error) {
		console.log("Error in updateProfile controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}
