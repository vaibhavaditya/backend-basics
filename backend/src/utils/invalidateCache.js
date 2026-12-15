import { redisClient } from "../db/redis.js";

export const invalidateCache = async (key) => {
    try {
        await redisClient.del(key);
    } catch (error) {
        console.error("Redis invalidation error:", error.message);
    }
};