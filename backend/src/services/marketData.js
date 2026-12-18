
import { getRedisClient } from "../config/redis.js";

export const getPricesByIds = async ({
    ids,
    currency = "usd"
}) => {
    if (!Array.isArray(ids) || ids.length === 0) {
        return [];
    }

    const normalizedCurrency = currency.toLowerCase();
    const uniqueIds = [...new Set(ids)].sort();

    const cacheKey =
        `crypto:prices:bulk:${normalizedCurrency}:${uniqueIds.join(",")}`;

    const redis = getRedisClient();

    // Check Redis first
    if (redis) {
        try {
            const cached = await redis.get(cacheKey);

            if (cached) {
                console.log("Portfolio prices: CACHE HIT");
                return JSON.parse(cached);
            }
        } catch (error) {
            console.error("Redis read failed:", error.message);
        }
    }

    console.log("Portfolio prices: CACHE MISS");

    const params = new URLSearchParams({
        vs_currency: normalizedCurrency,
        ids: uniqueIds.join(",")
    });

    const url =
        `${process.env.COINGECKO_BASE_URL}/coins/markets?${params}`;

    const headers = {};

    if (process.env.COINGECKO_API_KEY) {
        headers["x-cg-demo-api-key"] = process.env.COINGECKO_API_KEY;
    }

    const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const error = new Error("Market price provider request failed");
        error.statusCode = response.status === 429 ? 503 : 502;
        throw error;
    }

    const data = await response.json();

    const prices = data.map((coin) => ({
        providerId: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        currentPrice: String(coin.current_price),
        marketCap: coin.market_cap,
        priceChange24h: coin.price_change_percentage_24h,
        lastUpdated: coin.last_updated
    }));

    // Cache for 30 seconds
    if (redis) {
        try {
            await redis.set(cacheKey, JSON.stringify(prices), {
                EX: 30
            });
        } catch (error) {
            console.error("Redis write failed:", error.message);
        }
    }

    return prices;
};
