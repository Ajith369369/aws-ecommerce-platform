import { Request, Response, Router } from "express";
import mongoose from "mongoose";
import { redisClient } from "../config/redis";

const router = Router();

/**
 * GET /api/v1/health
 * Health check endpoint
 */
router.get("/", async (req: Request, res: Response) => {
  const startTime = process.uptime();

  // Check Redis connection
  let redisStatus = "disconnected";
  try {
    await redisClient.ping();
    redisStatus = "connected";
  } catch (error) {
    redisStatus = "error";
  }

  // Check MongoDB connection
  const mongoStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(startTime),
    services: {
      redis: redisStatus,
      mongodb: mongoStatus,
    },
  });
});

export default router;
