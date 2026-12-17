
import mongoose from "mongoose";
import Portfolio from "../models/Portfolio.js";

const verifyPortfolioOwnership = async (req, res, next) => {
    try {
        const { portfolioId } = req.params;

        if (!mongoose.isValidObjectId(portfolioId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid portfolio ID"
            });
        }

        const portfolio = await Portfolio.findOne({
            _id: portfolioId,
            userId: req.user._id
        });

        if (!portfolio) {
            return res.status(404).json({
                success: false,
                message: "Portfolio not found"
            });
        }

        req.portfolio = portfolio;

        next();

    } catch (error) {
        next(error);
    }
};

export default verifyPortfolioOwnership;
