import { User } from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import { generateTokenAndSetCookie, getCookieOptions } from "../utils/generateToken.js";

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

		const PROFILE_PICS = ["/avatar1.png", "/avatar2.png", "/avatar3.png"];

		const image = PROFILE_PICS[Math.floor(Math.random() * PROFILE_PICS.length)];

		const newUser = new User({
			email,
			password: hashedPassword,
			username,
			image,
		});

		await newUser.save();
		generateTokenAndSetCookie(newUser._id, res);

		res.status(201).json({
			success: true,
			user: {
				...newUser._doc,
				password: "",
			},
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

		const isPasswordCorrect = await bcryptjs.compare(password, user.password);

		if (!isPasswordCorrect) {
			return res.status(400).json({ success: false, message: "Invalid credentials" });
		}

		generateTokenAndSetCookie(user._id, res);

		res.status(200).json({
			success: true,
			user: {
				...user._doc,
				password: "",
			},
		});
	} catch (error) {
		console.log("Error in login controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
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
		res.status(200).json({ success: true, user: req.user });
	} catch (error) {
		console.log("Error in authCheck controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}

const VALID_AVATARS = new Set(["/avatar1.png", "/avatar2.png", "/avatar3.png"]);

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

		if (image !== undefined) {
			if (!VALID_AVATARS.has(image)) {
				return res.status(400).json({ success: false, message: "Invalid avatar selection" });
			}
			user.image = image;
		}

		if (newPassword) {
			if (!currentPassword) {
				return res.status(400).json({ success: false, message: "Current password is required" });
			}
			const isMatch = await bcryptjs.compare(currentPassword, user.password);
			if (!isMatch) {
				return res.status(400).json({ success: false, message: "Current password is incorrect" });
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
			user: {
				...user._doc,
				password: "",
			},
		});
	} catch (error) {
		console.log("Error in updateProfile controller", error.message);
		res.status(500).json({ success: false, message: "Internal server error" });
	}
}
