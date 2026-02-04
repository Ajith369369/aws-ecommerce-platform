import { Request, Response, Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../schemas/authSchemas";
import {
  getCurrentUser,
  login,
  logout,
  refreshAccessToken,
  register,
} from "../services/authService";
import { verifyRefreshToken } from "../utils/jwt";
import { logger } from "../utils/logger";

const router = Router();

// Stricter rate limiting for auth endpoints
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: "Too many authentication attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
router.post(
  "/register",
  authRateLimiter,
  validate(registerSchema),
  async (req: Request, res: Response) => {
    const result = await register(req.body);
    res.status(201).json(result);
  }
);

/**
 * POST /api/v1/auth/login
 * Login user and get tokens
 */
router.post(
  "/login",
  authRateLimiter,
  validate(loginSchema),
  async (req: Request, res: Response) => {
    const result = await login(req.body);

    // Set refresh token in HttpOnly cookie
    res.cookie("refreshToken", result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      accessToken: result.accessToken,
      user: result.user,
    });
  }
);

/**
 * POST /api/v1/auth/refresh
 * Refresh access token using refresh token from cookie
 */
router.post("/refresh", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Refresh token not found",
      },
    });
  }

  try {
    // refreshAccessToken verifies the token internally
    const result = await refreshAccessToken(refreshToken);

    // Set new refresh token in cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({
      accessToken: result.accessToken,
    });
  } catch (error) {
    logger.error({ error }, "Token refresh failed");
    res.clearCookie("refreshToken");
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Invalid or expired refresh token",
      },
    });
  }
});

/**
 * POST /api/v1/auth/logout
 * Logout user and invalidate refresh token
 */
router.post("/logout", authenticate, async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      await logout(payload.sessionId);
    } catch (error) {
      // Token might be invalid, continue with logout
      logger.warn({ error }, "Error during logout");
    }
  }

  res.clearCookie("refreshToken");
  res.json({ message: "Logged out successfully" });
});

/**
 * GET /api/v1/auth/me
 * Get current authenticated user
 */
router.get("/me", authenticate, async (req: Request, res: Response) => {
  const user = await getCurrentUser(req.user!.sub);
  res.json({ user });
});

export default router;
