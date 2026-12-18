
import Decimal from "decimal.js";
import Holding from "../models/Holding.js";
import Portfolio from "../models/Portfolio.js";
import { getPricesByIds } from "./marketData.js";

export const getPortfolioSummary = async ({
    portfolioId,
    userId,
    currency = "usd"
}) => {
    // 1. Validate currency
    const normalizedCurrency = currency.toLowerCase();

    if (!["usd", "inr", "eur"].includes(normalizedCurrency)) {
        const error = new Error("Unsupported currency");
        error.statusCode = 400;
        throw error;
    }

    // 2. Verify ownership
    const portfolio = await Portfolio.findOne({
        _id: portfolioId,
        userId
    }).lean();

    if (!portfolio) {
        const error = new Error("Portfolio not found");
        error.statusCode = 404;
        throw error;
    }

    // 3. Fetch current holdings
    const holdings = await Holding.find({
        portfolioId
    })
        .populate("assetId", "name symbol providerId imageUrl")
        .lean();

    if (holdings.length === 0) {
        return {
            currency: normalizedCurrency.toUpperCase(),
            totalCurrentValue: "0",
            totalCostBasis: "0",
            unrealizedProfitLoss: "0",
            assets: []
        };
    }

    // 4. Get provider IDs
    const providerIds = holdings.map(
        (holding) => holding.assetId.providerId
    );

    // 5. Get live/cached market prices
    const prices = await getPricesByIds({
        ids: providerIds,
        currency: normalizedCurrency
    });

    const priceMap = new Map(
        prices.map((price) => [price.providerId, price])
    );

    // 6. Calculate valuation using Decimal.js
    let totalCurrentValue = new Decimal(0);
    let totalCostBasis = new Decimal(0);

    const assets = holdings.map((holding) => {
        const asset = holding.assetId;
        const marketData = priceMap.get(asset.providerId);

        if (!marketData || marketData.currentPrice === null) {
            const error = new Error(
                `Current price unavailable for ${asset.symbol}`
            );
            error.statusCode = 503;
            throw error;
        }

        const quantity = new Decimal(holding.quantity.toString());
        const averageBuyPrice = new Decimal(
            holding.averageBuyPrice.toString()
        );
        const currentPrice = new Decimal(
            String(marketData.currentPrice)
        );

        const currentValue = quantity.mul(currentPrice);
        const costBasis = quantity.mul(averageBuyPrice);
        const unrealizedPL = currentValue.minus(costBasis);

        totalCurrentValue = totalCurrentValue.plus(currentValue);
        totalCostBasis = totalCostBasis.plus(costBasis);

        return {
            assetId: asset._id,
            name: asset.name,
            symbol: asset.symbol,
            quantity: quantity.toString(),
            currentPrice: currentPrice.toString(),
            currentValue: currentValue.toFixed(8),
            costBasis: costBasis.toFixed(8),
            unrealizedProfitLoss: unrealizedPL.toFixed(8),
            lastUpdated: marketData.lastUpdated
        };
    });

    return {
        currency: normalizedCurrency.toUpperCase(),
        totalCurrentValue: totalCurrentValue.toFixed(8),
        totalCostBasis: totalCostBasis.toFixed(8),
        unrealizedProfitLoss:
            totalCurrentValue.minus(totalCostBasis).toFixed(8),
        assets
    };
};
