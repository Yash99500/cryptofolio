
import express from "express";

import {
    search,
    addAsset,
    getPrices
} from "../controllers/assetController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/search", search);
router.post("/", addAsset);
router.get("/prices", getPrices);

export default router;
