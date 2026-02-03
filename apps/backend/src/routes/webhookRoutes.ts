import crypto from "crypto";
import { Request, Response, Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env";
import { redisClient } from "../config/redis";
import { logger } from "../utils/logger";

const router = Router();

const IDEMPOTENCY_KEY_PREFIX = "idempotency:";
const IDEMPOTENCY_TTL = 24 * 60 * 60; // 24 hours

/**
 * Verify webhook signature
 */
function verifyWebhookSignature(payload: string, signature: string): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", env.WEBHOOK_SECRET)
    .update(payload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

/**
 * Check idempotency
 */
async function checkIdempotency(idempotencyKey: string): Promise<boolean> {
  const key = `${IDEMPOTENCY_KEY_PREFIX}${idempotencyKey}`;
  const exists = await redisClient.exists(key);
  return exists === 1;
}

/**
 * Store idempotency key
 */
async function storeIdempotencyKey(idempotencyKey: string, result: any): Promise<void> {
  const key = `${IDEMPOTENCY_KEY_PREFIX}${idempotencyKey}`;
  await redisClient.setEx(key, IDEMPOTENCY_TTL, JSON.stringify(result));
}

/**
 * POST /api/v1/webhooks/orders
 * Webhook endpoint for order events with idempotency
 */
router.post("/orders", async (req: Request, res: Response) => {
  const idempotencyKey =
    req.headers["x-idempotency-key"] || req.body.id || uuidv4();

  // Check idempotency
  const isDuplicate = await checkIdempotency(idempotencyKey);
  if (isDuplicate) {
    logger.info({ idempotencyKey }, "Duplicate webhook request detected");
    const key = `${IDEMPOTENCY_KEY_PREFIX}${idempotencyKey}`;
    const cachedResult = await redisClient.get(key);
    if (cachedResult) {
      return res.status(200).json(JSON.parse(cachedResult));
    }
    return res.status(200).json({ message: "Already processed" });
  }

  // Verify webhook signature
  const signature = req.headers["x-signature"] as string;
  if (signature && env.WEBHOOK_SECRET) {
    const isValid = verifyWebhookSignature(
      JSON.stringify(req.body),
      signature
    );
    if (!isValid) {
      return res.status(401).json({
        error: {
          code: "INVALID_SIGNATURE",
          message: "Invalid webhook signature",
        },
      });
    }
  }

  try {
    // Process webhook (simplified - just log for now)
    logger.info({ idempotencyKey, body: req.body }, "Processing webhook");

    // Simulate processing
    const result = {
      idempotencyKey,
      processed: true,
      timestamp: new Date().toISOString(),
    };

    // Store idempotency key
    await storeIdempotencyKey(idempotencyKey, result);

    // Return 202 Accepted (async processing)
    res.status(202).json(result);
  } catch (error) {
    logger.error({ error, idempotencyKey }, "Webhook processing failed");

    // Retry logic could be implemented here
    res.status(500).json({
      error: {
        code: "PROCESSING_ERROR",
        message: "Failed to process webhook",
      },
    });
  }
});

export default router;
