
import { redisClient } from "../db/redis.js";

export const redisCatch = async (key, cb, ttl = 3600) => {
    // Try reading from Redis
    try {
        const cached = await redisClient.get(key);

        if (cached !== null) {
            console.log("Redis Cache HIT:", key);
            return JSON.parse(cached);
        }
    } catch (error) {
        console.log("Redis GET error:", error.message);
    }

    console.log("Redis Cache MISS:", key);

    // Fetch from database
    const fresh = await cb();

    // Try storing in Redis
    try {
        await redisClient.set(
            key,
            JSON.stringify(fresh),
            { EX: ttl }
        );
    } catch (error) {
        console.log("Redis SET error:", error.message);
    }

    return fresh;
};
