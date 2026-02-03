import { NotFoundError } from "../errors/AppError";
import { productSyncQueue } from "../jobs/queues";
import { Job } from "../models/Job";
import { logger } from "../utils/logger";

/**
 * Get all jobs with optional filtering
 */
export async function getJobs(query?: {
  status?: string;
  type?: string;
  limit?: number;
  skip?: number;
}) {
  const mongoQuery: any = {};
  if (query?.status) {
    mongoQuery.status = query.status;
  }
  if (query?.type) {
    mongoQuery.type = query.type;
  }

  const jobs = await Job.find(mongoQuery)
    .sort({ createdAt: -1 })
    .limit(query?.limit || 50)
    .skip(query?.skip || 0)
    .lean();

  return jobs;
}

/**
 * Get job by ID
 */
export async function getJobById(id: string) {
  const job = await Job.findOne({ jobId: id }).lean();
  if (!job) {
    throw new NotFoundError("Job", id);
  }
  return job;
}

/**
 * Get job summary for dashboard
 */
export async function getJobSummary() {
  const [pending, active, completed, failed, recent] = await Promise.all([
    Job.countDocuments({ status: "pending" }),
    Job.countDocuments({ status: "active" }),
    Job.countDocuments({ status: "completed" }),
    Job.countDocuments({ status: "failed" }),
    Job.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return {
    counts: {
      pending,
      active,
      completed,
      failed,
      total: pending + active + completed + failed,
    },
    recent,
  };
}

/**
 * Trigger a product sync job
 */
export async function triggerProductSync() {
  const job = await productSyncQueue.add("sync-products", {}, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  });

  logger.info({ jobId: job.id }, "Product sync job triggered");

  // Create job record in MongoDB
  const jobRecord = new Job({
    jobId: job.id!,
    type: "product-sync",
    status: "pending",
  });
  await jobRecord.save();

  return {
    jobId: job.id,
    status: "pending",
  };
}

/**
 * Retry a failed job
 */
export async function retryJob(jobId: string) {
  const jobRecord = await Job.findOne({ jobId });
  if (!jobRecord) {
    throw new NotFoundError("Job", jobId);
  }

  if (jobRecord.status !== "failed") {
    throw new Error("Only failed jobs can be retried");
  }

  // Trigger new job based on type
  if (jobRecord.type === "product-sync") {
    return await triggerProductSync();
  }

  throw new Error(`Job type ${jobRecord.type} retry not implemented`);
}
