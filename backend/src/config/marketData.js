
const marketDataRequest = async (endpoint) => {
    const baseURL = process.env.COINGECKO_BASE_URL;
    const apiKey = process.env.COINGECKO_API_KEY;

    if (!baseURL || !apiKey) {
        throw new Error("CoinGecko configuration is missing");
    }

    const response = await fetch(`${baseURL}${endpoint}`, {
        headers: {
            accept: "application/json",
            "x-cg-demo-api-key": apiKey
        },
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const error = new Error(
            `CoinGecko request failed: ${response.status}`
        );

        error.statusCode = response.status === 429 ? 503 : 502;
        throw error;
    }

    return response.json();
};

export default marketDataRequest;
