import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError";
import { logger } from "../utils/logger";

/**
 * Global error handling middleware
 * Returns standardized error responses
 */
export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const requestId = req.id || "unknown";

  // Log error with context
  logger.error(
    {
      err,
      requestId,
      path: req.path,
      method: req.method,
      statusCode: err instanceof AppError ? err.statusCode : 500,
    },
    "Request error"
  );

  // Handle known operational errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        requestId,
        timestamp: new Date().toISOString(),
        details: err.details,
      },
    });
    return;
  }

  // Handle unknown errors (don't expose internal details in production)
  const statusCode = 500;
  const message =
    process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message;

  res.status(statusCode).json({
    error: {
      code: "INTERNAL_ERROR",
      message,
      requestId,
      timestamp: new Date().toISOString(),
    },
  });
}
