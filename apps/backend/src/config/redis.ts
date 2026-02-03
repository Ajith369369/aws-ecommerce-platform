import { createClient } from "redis";
import { logger } from "../utils/logger";
import { env } from "./env";

/**
 * Creates a Redis client supporting both REDIS_URL and separate HOST/PORT formats
 * Supports Redis Cloud (rediss://) and ElastiCache/local Redis
 */
export function createRedisClient() {
  // Option 1: Use REDIS_URL if provided (Redis Cloud, Upstash)
  if (env.REDIS_URL) {
    const client = createClient({
      url: env.REDIS_URL,
    });

    client.on("error", (err) => {
      logger.error({ err }, "Redis client error");
    });

    client.on("connect", () => {
      logger.info("Redis client connected via URL");
    });

    return client;
  }

  // Option 2: Use separate HOST/PORT (ElastiCache, local Redis)
  const client = createClient({
    socket: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      tls: env.REDIS_TLS,
    },
    password: env.REDIS_PASSWORD || undefined,
  });

  client.on("error", (err) => {
    logger.error({ err }, "Redis client error");
  });

  client.on("connect", () => {
    logger.info("Redis client connected via HOST/PORT");
  });

  return client;
}

export const redisClient = createRedisClient();

// Connect Redis client
export async function connectRedis() {
  try {
    await redisClient.connect();
    logger.info("Redis connected successfully");
  } catch (error) {
    logger.error({ error }, "Failed to connect to Redis");
    throw error;
  }
}

// Disconnect Redis client
export async function disconnectRedis() {
  try {
    await redisClient.quit();
    logger.info("Redis disconnected");
  } catch (error) {
    logger.error({ error }, "Failed to disconnect from Redis");
  }
}
