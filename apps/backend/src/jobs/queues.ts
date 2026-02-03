import { Queue } from "bullmq";
import { env } from "../config/env";

/**
 * Create Redis connection for BullMQ
 * Supports both REDIS_URL and separate HOST/PORT formats
 */
function createBullMQConnection() {
  if (env.REDIS_URL) {
    // Use REDIS_URL format
    return {
      connection: {
        url: env.REDIS_URL,
      },
    };
  }

  // Use separate HOST/PORT format
  return {
    connection: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
      tls: env.REDIS_TLS ? {} : undefined,
    },
  };
}

const connection = createBullMQConnection();

/**
 * Product sync queue
 */
export const productSyncQueue = new Queue("product-sync", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  },
});
