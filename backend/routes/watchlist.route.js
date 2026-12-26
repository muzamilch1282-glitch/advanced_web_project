import express from "express";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "../controllers/watchlist.controller.js";

const router = express.Router();

router.get("/", getWatchlist);
router.post("/", addToWatchlist);
router.delete("/:id", removeFromWatchlist);

export default router;
