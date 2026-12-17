
import {
    searchAssets,
    saveAsset,
    getMarketPrices
} from "../services/assetService.js";

// Search external assets
export const search = async (req, res, next) => {
    try {
        const assets = await searchAssets(req.query.q);

        res.status(200).json({
            success: true,
            count: assets.length,
            data: assets
        });
    } catch (error) {
        next(error);
    }
};

// Save selected asset
export const addAsset = async (req, res, next) => {
    try {
        const asset = await saveAsset({
            providerId: req.body.providerId
        });

        res.status(201).json({
            success: true,
            message: "Asset added successfully",
            data: asset
        });
    } catch (error) {
        next(error);
    }
};

// Get prices for saved assets
export const getPrices = async (req, res, next) => {
    try {
        const prices = await getMarketPrices({
            currency: req.query.currency || "usd",
            page: Number(req.query.page) || 1,
            perPage: Number(req.query.perPage) || 20
        });

        res.status(200).json({
            success: true,
            count: prices.length,
            data: prices
        });
    } catch (error) {
        next(error);
    }
};
