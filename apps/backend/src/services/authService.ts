import { v4 as uuidv4 } from "uuid";
import { redisClient } from "../config/redis";
import { ConflictError, UnauthorizedError } from "../errors/AppError";
import { User } from "../models/User";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { logger } from "../utils/logger";

const REFRESH_TOKEN_PREFIX = "refreshToken:";
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 days in seconds

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
}

/**
 * Register a new user
 */
export async function register(input: RegisterInput): Promise<{ user: any }> {
  // Check if user already exists
  const existingUser = await User.findOne({ email: input.email.toLowerCase() });
  if (existingUser) {
    throw new ConflictError("User with this email already exists");
  }

  // Create user
  const user = new User({
    email: input.email.toLowerCase(),
    passwordHash: input.password, // Will be hashed by pre-save hook
    name: input.name,
    role: "user", // Default role
  });

  await user.save();

  // Return user without passwordHash
  const userObj = user.toJSON();
  return { user: userObj };
}

/**
 * Login user and issue tokens
 */
export async function login(input: LoginInput): Promise<AuthResponse> {
  // Find user with passwordHash
  const user = await User.findOne({ email: input.email.toLowerCase() }).select(
    "+passwordHash"
  );

  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(input.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  // Generate session ID
  const sessionId = uuidv4();

  // Issue access token
  const accessToken = signAccessToken({
    sub: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  // Issue refresh token
  const refreshToken = signRefreshToken({
    sub: user._id.toString(),
    sessionId,
  });

  // Store refresh token in Redis
  const refreshTokenKey = `${REFRESH_TOKEN_PREFIX}${sessionId}`;
  await redisClient.setEx(
    refreshTokenKey,
    REFRESH_TOKEN_EXPIRY,
    JSON.stringify({
      userId: user._id.toString(),
      sessionId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    })
  );

  logger.info({ userId: user._id.toString(), sessionId }, "User logged in");

  return {
    accessToken,
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<{ accessToken: string }> {
  try {
    // Verify refresh token
    const payload = verifyRefreshToken(refreshToken);

    // Check if refresh token exists in Redis
    const refreshTokenKey = `${REFRESH_TOKEN_PREFIX}${payload.sessionId}`;
    const tokenData = await redisClient.get(refreshTokenKey);

    if (!tokenData) {
      throw new UnauthorizedError("Refresh token not found or expired");
    }

    const tokenInfo = JSON.parse(tokenData);

    // Verify user ID matches
    if (tokenInfo.userId !== payload.sub) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    // Get user
    const user = await User.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    // Issue new access token
    const accessToken = signAccessToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Rotate refresh token (invalidate old, create new)
    await redisClient.del(refreshTokenKey);

    const newSessionId = uuidv4();
    const newRefreshToken = signRefreshToken({
      sub: user._id.toString(),
      sessionId: newSessionId,
    });

    const newRefreshTokenKey = `${REFRESH_TOKEN_PREFIX}${newSessionId}`;
    await redisClient.setEx(
      newRefreshTokenKey,
      REFRESH_TOKEN_EXPIRY,
      JSON.stringify({
        userId: user._id.toString(),
        sessionId: newSessionId,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      })
    );

    logger.info({ userId: user._id.toString(), sessionId: newSessionId }, "Token refreshed");

    return { accessToken };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError("Invalid refresh token");
  }
}

/**
 * Logout user (invalidate refresh token)
 */
export async function logout(sessionId: string): Promise<void> {
  const refreshTokenKey = `${REFRESH_TOKEN_PREFIX}${sessionId}`;
  await redisClient.del(refreshTokenKey);
  logger.info({ sessionId }, "User logged out");
}

/**
 * Get current user by ID
 */
export async function getCurrentUser(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new UnauthorizedError("User not found");
  }
  return user.toJSON();
}
