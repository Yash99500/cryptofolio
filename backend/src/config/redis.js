
import { createClient } from "redis";

let redisClient;

export const connectRedis = async () => {
    redisClient = createClient({
        url: process.env.REDIS_URL,
        socket: {
            connectTimeout: 5000,
            reconnectStrategy: (retries) => {
                if (retries > 3) {
                    return new Error("Redis reconnect limit reached");
                }

                return Math.min(retries * 200, 1000);
            }
        }
    });

    redisClient.on("error", (error) => {
        console.error("Redis error:", error.message);
    });

    await redisClient.connect();

    console.log("Redis connected successfully");
};

export const getRedisClient = () => {
    if (redisClient?.isReady) {
        return redisClient;
    }

    return null;
};
