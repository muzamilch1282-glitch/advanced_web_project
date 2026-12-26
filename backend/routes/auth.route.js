import express from "express";
import {
	authCheck,
	googleAuth,
	login,
	logout,
	signup,
	updateProfile,
	uploadAvatar,
} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";
import { uploadAvatarMiddleware } from "../middleware/upload.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleAuth);
router.post("/logout", logout);

router.get("/authCheck", protectRoute, authCheck);
router.put("/profile", protectRoute, updateProfile);
router.post("/profile/avatar", protectRoute, uploadAvatarMiddleware, uploadAvatar);

export default router;
