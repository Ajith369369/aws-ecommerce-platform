import { Request, Response, Router } from "express";
import mongoose from "mongoose";
import { redisClient } from "../config/redis";
import { productSyncQueue } from "../jobs/queues";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// All system routes require admin authentication
router.use(authenticate);
router.use(authorize("admin"));

/**
 * GET /api/v1/system/status
 * Get system status (Redis, queue health)
 */
router.get("/status", async (req: Request, res: Response) => {
  // Redis status
  let redisConnected = false;
  let redisInfo: any = null;
  try {
    await redisClient.ping();
    redisConnected = true;
    redisInfo = await redisClient.info("stats");
  } catch (error) {
    redisConnected = false;
  }

  // MongoDB status
  const mongoConnected = mongoose.connection.readyState === 1;

  // Queue status
  const [waiting, active, completed, failed] = await Promise.all([
    productSyncQueue.getWaitingCount(),
    productSyncQueue.getActiveCount(),
    productSyncQueue.getCompletedCount(),
    productSyncQueue.getFailedCount(),
  ]);

  res.json({
    redis: {
      connected: redisConnected,
      info: redisInfo,
    },
    mongodb: {
      connected: mongoConnected,
      readyState: mongoose.connection.readyState,
    },
    queue: {
      productSync: {
        waiting,
        active,
        completed,
        failed,
      },
    },
  });
});

/**
 * GET /api/v1/cache/stats
 * Get Redis cache statistics
 */
router.get("/cache/stats", async (req: Request, res: Response) => {
  try {
    const info = await redisClient.info("stats");
    const keyspace = await redisClient.info("keyspace");

    // Parse info strings
    const stats: Record<string, any> = {};
    info.split("\r\n").forEach((line) => {
      const [key, value] = line.split(":");
      if (key && value) {
        stats[key] = value;
      }
    });

    res.json({
      stats,
      keyspace,
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: "CACHE_ERROR",
        message: "Failed to get cache statistics",
      },
    });
  }
});

export default router;
