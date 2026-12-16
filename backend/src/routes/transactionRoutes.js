
import express from "express";

import {
    buyAsset,
    sellAsset
} from "../controllers/transactionController.js";

import devAuth from "../middleware/devAuth.js";

const router = express.Router();

router.post("/buy", devAuth, buyAsset);
router.post("/sell", devAuth, sellAsset);

export default router;
