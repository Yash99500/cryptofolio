
import express from "express";

import {
    create,
    getAll,
    getOne,
    update,
    remove,
    getPortfolioSummaryController
} from "../controllers/portfolioController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All portfolio endpoints require authentication.
router.use(protect);

router.post("/", create);
router.get("/", getAll);
router.get("/:portfolioId", getOne);
router.patch("/:portfolioId", update);
router.delete("/:portfolioId", remove);
router.get("/:portfolioId/summary",getPortfolioSummaryController);

export default router;
