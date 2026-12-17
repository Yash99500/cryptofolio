
import express from "express";

import {
    buyAsset,
    sellAsset
} from "../controllers/transactionController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/buy", protect, buyAsset);
router.post("/sell", protect, sellAsset);

export default router;
