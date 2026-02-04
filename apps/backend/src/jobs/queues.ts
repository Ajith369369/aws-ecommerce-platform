import { Queue } from "bullmq";
import { env } from "../config/env";

/**
 * Create Redis connection options for BullMQ
 * Supports both REDIS_URL and separate HOST/PORT formats
 */
function createBullMQConnection() {
  if (env.REDIS_URL) {
    // Use REDIS_URL format
    return {
      url: env.REDIS_URL,
    };
  }

  // Use separate HOST/PORT format
  return {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    tls: env.REDIS_TLS ? {} : undefined,
  };
}

const connectionOptions = createBullMQConnection();

/**
 * Export connection options for use in workers
 */
export { connectionOptions };

/**
 * Product sync queue
 */
export const productSyncQueue = new Queue("product-sync", {
  connection: connectionOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  },
});
