import Holding from "../models/Holding.js";
import Portfolio from "../models/Portfolio.js";

export const createPortfolio = async ({
    userId,
    name,
    baseCurrency
}) => {

    if (!name || !name.trim()) {
        const error = new Error("Portfolio name is required");
        error.statusCode = 400;
        throw error;
    }

    const portfolio = await Portfolio.create({
        userId,
        name: name.trim(),
        baseCurrency: baseCurrency || "USD"
    });

    return portfolio;
};


export const getUserPortfolios = async (userId) => {

    const portfolios = await Portfolio.find({
        userId
    }).sort({ createdAt: -1 });

    return portfolios;
};


export const getPortfolioById = async ({
    portfolioId,
    userId
}) => {

    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    });

    if (!portfolio) {
        const error = new Error("Portfolio not found");
        error.statusCode = 404;
        throw error;
    }

    return portfolio;
};


export const updatePortfolio = async ({
    portfolioId,
    userId,
    name,
    baseCurrency
}) => {

    const updates = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            const error = new Error("Invalid portfolio name");
            error.statusCode = 400;
            throw error;
        }

        updates.name = name.trim();
    }

    if (baseCurrency !== undefined) {
        if (!["USD", "INR", "EUR"].includes(baseCurrency)) {
            const error = new Error("Invalid base currency");
            error.statusCode = 400;
            throw error;
        }

        updates.baseCurrency = baseCurrency;
    }

    if (Object.keys(updates).length === 0) {
        const error = new Error("No valid fields provided");
        error.statusCode = 400;
        throw error;
    }

    const portfolio = await Portfolio.findOneAndUpdate(
        {
            _id: portfolioId,
            userId
        },
        updates,
        {
            new: true,
            runValidators: true
        }
    );

    if (!portfolio) {
        const error = new Error("Portfolio not found");
        error.statusCode = 404;
        throw error;
    }

    return portfolio;
};
export const deletePortfolio = async ({
    portfolioId,
    userId
}) => {

    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    });

    if (!portfolio) {
        const error = new Error("Portfolio not found");
        error.statusCode = 404;
        throw error;
    }

    const [holdingExists, transactionExists] = await Promise.all([
        Holding.exists({ portfolioId }),
        Transaction.exists({ portfolioId })
    ]);

    if (holdingExists || transactionExists) {
        const error = new Error(
            "Cannot delete a portfolio with holdings or transaction history"
        );

        error.statusCode = 409;
        throw error;
    }

    await Portfolio.deleteOne({
        _id: portfolioId,
        userId
    });

    return {
        message: "Portfolio deleted successfully"
    };
};

