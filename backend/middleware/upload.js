import fs from "fs";
import path from "path";
import multer from "multer";

export const AVATAR_UPLOAD_DIR = path.join(path.resolve(), "backend", "uploads", "avatars");
fs.mkdirSync(AVATAR_UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Map([
	["image/jpeg", ".jpg"],
	["image/png", ".png"],
	["image/webp", ".webp"],
	["image/gif", ".gif"],
]);

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => {
		cb(null, AVATAR_UPLOAD_DIR);
	},
	filename: (req, file, cb) => {
		const ext = ALLOWED_MIME_TYPES.get(file.mimetype) || ".png";
		cb(null, `avatar-${req.user._id}-${Date.now()}${ext}`);
	},
});

const upload = multer({
	storage,
	limits: { fileSize: 2 * 1024 * 1024 },
	fileFilter: (_req, file, cb) => {
		if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
			return cb(new Error("Only JPG, PNG, WEBP, and GIF images are allowed"));
		}
		cb(null, true);
	},
});

export function uploadAvatarMiddleware(req, res, next) {
	upload.single("avatar")(req, res, (err) => {
		if (err) {
			if (err.code === "LIMIT_FILE_SIZE") {
				return res.status(400).json({ success: false, message: "Image must be 2MB or smaller" });
			}
			return res.status(400).json({ success: false, message: err.message || "Invalid file upload" });
		}
		next();
	});
}
