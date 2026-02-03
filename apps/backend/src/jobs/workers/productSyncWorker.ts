import { Job, Worker } from "bullmq";
import { Job as JobModel } from "../../models/Job";
import { syncProductsFromExternalAPI } from "../../services/productService";
import { logger } from "../../utils/logger";
import { productSyncQueue } from "../queues";

/**
 * BullMQ worker for product sync jobs
 */
export const productSyncWorker = new Worker(
  "product-sync",
  async (job: Job) => {
    const jobId = job.id;

    if (!jobId) {
      throw new Error("Job ID is missing");
    }

    logger.info({ jobId }, "Starting product sync job");

    // Update job status to active
    await JobModel.findOneAndUpdate(
      { jobId: jobId.toString() },
      {
        status: "active",
        startedAt: new Date(),
        progress: 0,
      },
      { upsert: true }
    );

    try {
      // Update progress
      await job.updateProgress(25);

      // Sync products
      const result = await syncProductsFromExternalAPI();

      // Update progress
      await job.updateProgress(100);

      // Update job status to completed
      await JobModel.findOneAndUpdate(
        { jobId: jobId.toString() },
        {
          status: "completed",
          completedAt: new Date(),
          progress: 100,
          result,
        }
      );

      logger.info({ jobId, result }, "Product sync job completed");

      return result;
    } catch (error) {
      logger.error({ jobId, error }, "Product sync job failed");

      // Update job status to failed
      await JobModel.findOneAndUpdate(
        { jobId: jobId.toString() },
        {
          status: "failed",
          completedAt: new Date(),
          error: error instanceof Error ? error.message : "Unknown error",
        }
      );

      throw error;
    }
  },
  {
    connection: productSyncQueue.opts.connection,
    concurrency: 1, // Process one job at a time
  }
);

// Worker event handlers
productSyncWorker.on("completed", (job) => {
  logger.info({ jobId: job.id }, "Product sync job completed");
});

productSyncWorker.on("failed", (job, err) => {
  logger.error({ jobId: job?.id, error: err }, "Product sync job failed");
});

productSyncWorker.on("error", (err) => {
  logger.error({ error: err }, "Product sync worker error");
});
