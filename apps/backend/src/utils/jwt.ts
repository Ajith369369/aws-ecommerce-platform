import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessTokenPayload {
  sub: string; // user ID
  email: string;
  role: string;
}

export interface RefreshTokenPayload {
  sub: string; // user ID
  sessionId: string;
}

/**
 * Sign access token with RS256 (RSA key pair)
 */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/**
 * Verify access token with RS256
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_PUBLIC_KEY, {
    algorithms: ["RS256"],
  }) as AccessTokenPayload;
}

/**
 * Sign refresh token with HS256 (symmetric secret)
 */
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

/**
 * Verify refresh token with HS256
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: ["HS256"],
  }) as RefreshTokenPayload;
}
