import Redis from "ioredis";
import { Logger } from "../../core/Logger";

export class RedisCacheService {
    private readonly client: Redis;

    constructor() {
        let redisUrl = process.env.DOCKER_REDIS_URL || process.env.REDIS_URL || "redis://:local_redis_pass@localhost:6379";
        const isLocal = process.env.IS_OFFLINE === "true" || redisUrl.includes("localhost") || redisUrl.includes("127.0.0.1") || redisUrl.includes("@redis:") || redisUrl.includes("@host.docker.internal:");

        if (process.env.IS_OFFLINE === "true" && redisUrl.includes("@redis:")) {
            redisUrl = redisUrl.replace("@redis:", "@localhost:");
        }

        const maskedUrl = redisUrl.replace(/:[^:@]*@/, ':***@');
        Logger.info({ maskedUrl, isLocal }, "Initializing RedisCacheService Data Tunnel");

        this.client = new Redis(redisUrl, {
            tls: isLocal ? undefined : { rejectUnauthorized: false },
            family: 0,
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            retryStrategy: (times) => {
                if (process.env.IS_OFFLINE === "true" && times > 3) {
                    return null;
                }
                return Math.min(times * 50, 2000);
            },
        });

        let isFirstError = true;
        this.client.on("error", (error: any) => {
            if (process.env.IS_OFFLINE === "true" && error?.code === "ECONNREFUSED") {
                if (isFirstError) {
                    Logger.warn("Redis is offline locally. Caching disabled dynamically.");
                    isFirstError = false;
                }
                return;
            }
            if (isFirstError) {
                Logger.error({ error }, "Critical Redis Connection Error");
                isFirstError = false;
            }
        });
    }

    async get<T>(key: string): Promise<T | null> {
        try {
            const data = await this.client.get(key);
            if (!data) return null;
            return JSON.parse(data) as T;
        } catch (error: any) {
            if (process.env.IS_OFFLINE !== "true") {
                Logger.warn({ error: error.message, key }, "Failed to GET cache from Redis");
            }
            return null;
        }
    }

    async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
        try {
            const payload = JSON.stringify(value);
            await this.client.set(key, payload, "EX", ttlSeconds);
        } catch (error: any) {
            if (process.env.IS_OFFLINE !== "true") {
                Logger.warn({ error: error.message, key }, "Failed to SET cache in Redis");
            }
        }
    }

    async invalidate(keyPrefix: string): Promise<void> {
        try {
            const keys = await this.client.keys(`${keyPrefix}*`);
            if (keys.length > 0) {
                await this.client.del(...keys);
            }
        } catch (error: any) {
            if (process.env.IS_OFFLINE !== "true") {
                Logger.warn({ error: error.message, keyPrefix }, "Failed to INVALIDATE cache in Redis");
            }
        }
    }

    async ensureConnected(): Promise<void> {
        if (this.client.status !== "ready") {
            try {
                await this.client.connect();
                Logger.info("Redis Server connected successfully");
            } catch (error: any) {
                if (process.env.IS_OFFLINE !== "true") {
                    Logger.error({ error: error.message }, "Failed to explicitly connect to Redis");
                }
            }
        }
    }
}