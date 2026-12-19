
import express from "express";
import { getTransactions } from "../controllers/transactionController.js";
import {
    buyAsset,
    sellAsset
} from "../controllers/transactionController.js";
import { getTransactionAnalyticsController } from "../controllers/transactionController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(protect);
router.post("/buy", protect, buyAsset);
router.post("/sell", protect, sellAsset);
router.get("/:portfolioId", getTransactions);
router.get("/:portfolioId/analytics",getTransactionAnalyticsController);
export default router;
