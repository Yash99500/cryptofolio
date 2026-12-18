
import {
    createPortfolio,
    getUserPortfolios,
    getPortfolioById,
    updatePortfolio,
    deletePortfolio
} from "../services/portfolioService.js";
import { getPortfolioSummary } from "../services/portfolioSummaryService.js";

// CREATE
export const create = async (req, res, next) => {
    try {
        const portfolio = await createPortfolio({
            userId: req.user._id,
            name: req.body.name,
            baseCurrency: req.body.baseCurrency
        });

        res.status(201).json({
            success: true,
            data: portfolio
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL
export const getAll = async (req, res, next) => {
    try {
        const portfolios = await getUserPortfolios(
            req.user._id
        );

        res.status(200).json({
            success: true,
            count: portfolios.length,
            data: portfolios
        });
    } catch (error) {
        next(error);
    }
};

// GET ONE
export const getOne = async (req, res, next) => {
    try {
        const portfolio = await getPortfolioById({
            portfolioId: req.params.portfolioId,
            userId: req.user._id
        });

        res.status(200).json({
            success: true,
            data: portfolio
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE
export const update = async (req, res, next) => {
    try {
        const portfolio = await updatePortfolio({
            portfolioId: req.params.portfolioId,
            userId: req.user._id,
            name: req.body.name,
            baseCurrency: req.body.baseCurrency
        });

        res.status(200).json({
            success: true,
            data: portfolio
        });
    } catch (error) {
        next(error);
    }
};

// DELETE
export const remove = async (req, res, next) => {
    try {
        const result = await deletePortfolio({
            portfolioId: req.params.portfolioId,
            userId: req.user._id
        });

        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
};

export const getPortfolioSummaryController = async (req, res, next) => {
    try {
        const summary = await getPortfolioSummary({
            portfolioId: req.params.portfolioId,
            userId: req.user._id,
            currency: req.query.currency || "usd"
        });

        res.status(200).json({
            success: true,
            summary
        });
    } catch (error) {
        next(error);
    }
};
