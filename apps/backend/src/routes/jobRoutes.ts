import { Request, Response, Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import {
    getJobById,
    getJobs,
    getJobSummary,
    retryJob,
    triggerProductSync,
} from "../services/jobService";

const router = Router();

// All job routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/jobs
 * Get all jobs with optional filtering
 */
router.get("/", async (req: Request, res: Response) => {
  const { status, type, limit, skip } = req.query;

  const jobs = await getJobs({
    status: status as string | undefined,
    type: type as string | undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    skip: skip ? parseInt(skip as string, 10) : undefined,
  });

  res.json({ jobs });
});

/**
 * GET /api/v1/jobs/summary
 * Get job summary for dashboard
 */
router.get("/summary", async (req: Request, res: Response) => {
  const summary = await getJobSummary();
  res.json(summary);
});

/**
 * GET /api/v1/jobs/:id
 * Get job by ID
 */
router.get("/:id", async (req: Request, res: Response) => {
  const job = await getJobById(req.params.id);
  res.json({ job });
});

/**
 * POST /api/v1/jobs/trigger
 * Manually trigger a job (admin only)
 */
router.post("/trigger", authorize("admin"), async (req: Request, res: Response) => {
  const result = await triggerProductSync();
  res.json(result);
});

/**
 * POST /api/v1/jobs/:id/retry
 * Retry a failed job (admin only)
 */
router.post("/:id/retry", authorize("admin"), async (req: Request, res: Response) => {
  const result = await retryJob(req.params.id);
  res.json(result);
});

export default router;
