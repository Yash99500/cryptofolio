
import Asset from "../models/Asset.js";
import marketDataRequest from "../config/marketData.js";

// A. Search external cryptocurrency catalog
export const searchAssets = async (query) => {
    if (!query || !query.trim()) {
        const error = new Error("Search query is required");
        error.statusCode = 400;
        throw error;
    }

    const result = await marketDataRequest(
        `/search?query=${encodeURIComponent(query.trim())}`
    );

    return result.coins.slice(0, 15).map((coin) => ({
        providerId: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        imageUrl: coin.large || coin.thumb,
        marketCapRank: coin.market_cap_rank
    }));
};

// B. Save a selected asset
export const saveAsset = async ({
    providerId
}) => {
    if (!providerId || typeof providerId !== "string") {
        const error = new Error("Valid provider ID is required");
        error.statusCode = 400;
        throw error;
    }

    const result = await marketDataRequest(
        `/coins/${encodeURIComponent(providerId)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false`
    );

    const asset = await Asset.findOneAndUpdate(
        { providerId: result.id },
        {
            $set: {
                name: result.name,
                symbol: result.symbol.toUpperCase(),
                imageUrl: result.image?.large || null,
                isActive: true
            },
            $setOnInsert: {
                providerId: result.id
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    return asset;
};

// C. Get current market prices
export const getMarketPrices = async ({
    currency = "usd",
    page = 1,
    perPage = 20
}) => {
    const assets = await Asset.find({
        isActive: true
    }).select("providerId");

    if (assets.length === 0) {
        return [];
    }

    const ids = assets.map(asset => asset.providerId).join(",");

    const result = await marketDataRequest(
        `/coins/markets?vs_currency=${encodeURIComponent(currency)}&ids=${encodeURIComponent(ids)}&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false`
    );

    return result.map(coin => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        image: coin.image,
        currentPrice: coin.current_price,
        marketCap: coin.market_cap,
        totalVolume: coin.total_volume,
        priceChange24h: coin.price_change_percentage_24h
    }));
};
