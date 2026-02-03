import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import "express-async-errors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { connectRedis, disconnectRedis } from "./config/redis";
import { productSyncWorker } from "./jobs/workers/productSyncWorker";
import { errorHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/authRoutes";
import healthRoutes from "./routes/healthRoutes";
import jobRoutes from "./routes/jobRoutes";
import productRoutes from "./routes/productRoutes";
import systemRoutes from "./routes/systemRoutes";
import webhookRoutes from "./routes/webhookRoutes";
import { logger } from "./utils/logger";
import { requestIdMiddleware } from "./utils/requestId";

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Compression
app.use(compression());

// Request ID middleware
app.use(requestIdMiddleware);

// Global rate limiting
const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: "Too many requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalRateLimiter);

// Health check (no rate limiting)
app.use("/api/v1/health", healthRoutes);

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/system", systemRoutes);
app.use("/api/v1/webhooks", webhookRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Export app for testing
export default app;

// Start server only if not in test environment
if (process.env.NODE_ENV !== "test") {
  // Graceful shutdown
  const server = app.listen(env.PORT, async () => {
    logger.info(`Server listening on port ${env.PORT}`);

    try {
      // Connect to database
      await connectDatabase();

      // Connect to Redis
      await connectRedis();

      logger.info("Application started successfully");
    } catch (error) {
      logger.error({ error }, "Failed to start application");
      process.exit(1);
    }
  });

  // Graceful shutdown handlers
  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Received shutdown signal");

    server.close(async () => {
      logger.info("HTTP server closed");

      try {
        // Disconnect from database
        await disconnectDatabase();

        // Disconnect from Redis
        await disconnectRedis();

        // Close BullMQ worker
        await productSyncWorker.close();

        logger.info("Application shut down gracefully");
        process.exit(0);
      } catch (error) {
        logger.error({ error }, "Error during shutdown");
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Handle unhandled promise rejections
  process.on("unhandledRejection", (reason, promise) => {
    logger.error({ reason, promise }, "Unhandled promise rejection");
  });

  // Handle uncaught exceptions
  process.on("uncaughtException", (error) => {
    logger.error({ error }, "Uncaught exception");
    process.exit(1);
  });
}
