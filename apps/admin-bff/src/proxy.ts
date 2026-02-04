import axios, { type AxiosResponse } from "axios";
import type { Request, Response } from "express";
import { env } from "./config/env";

const MAIN_API_BASE = env.MAIN_API_URL.replace(/\/$/, "");

/**
 * Forward cookies from backend Set-Cookie to the client so they are set for the BFF origin.
 * This way the browser sends them back to the BFF on subsequent requests.
 */
function applySetCookies(backendResponse: AxiosResponse, res: Response): void {
  const setCookies = backendResponse.headers["set-cookie"];
  if (!setCookies) return;

  const cookies = Array.isArray(setCookies) ? setCookies : [setCookies];
  for (const cookie of cookies) {
    // Parse "name=value; Path=/; HttpOnly; SameSite=Strict" into parts
    const [nameValue, ...parts] = cookie.split(";").map(s => s.trim());
    const [name, ...valueParts] = nameValue.split("=");
    const value = valueParts.join("=").trim();

    const options: Record<string, string | boolean | number | undefined> = {};
    for (const part of parts) {
      const [key, val] = part.split("=").map(s => s.trim());
      const keyLower = key.toLowerCase();
      if (keyLower === "path") options.path = val || "/";
      else if (keyLower === "max-age") options.maxAge = parseInt(val || "0", 10);
      else if (keyLower === "httponly") options.httpOnly = true;
      else if (keyLower === "secure") options.secure = true;
      else if (keyLower === "samesite")
        options.sameSite = (val?.toLowerCase() as "strict" | "lax" | "none") || "lax";
    }
    if (!options.path) options.path = "/";
    res.cookie(name, value, options);
  }
}

/**
 * Proxy request from browser to main API and stream response back.
 * Forwards Authorization, Cookie, Content-Type; rewrites Set-Cookie for BFF origin.
 */
export async function proxyToMainApi(req: Request, res: Response): Promise<void> {
  const path = req.originalUrl;
  const targetUrl = `${MAIN_API_BASE}${path}`;
  const method = req.method;

  const headers: Record<string, string> = {
    "content-type": req.headers["content-type"] || "application/json",
  };
  if (req.headers.authorization) {
    headers.authorization = req.headers.authorization;
  }
  if (req.headers.cookie) {
    headers.cookie = req.headers.cookie;
  }
  // Forward request ID if present for tracing
  if (req.headers["x-request-id"]) {
    headers["x-request-id"] = req.headers["x-request-id"] as string;
  }

  let body: string | undefined;
  if (method !== "GET" && method !== "HEAD" && req.body !== undefined) {
    body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  }

  try {
    const response = await axios({
      method,
      url: targetUrl,
      headers,
      data: body,
      validateStatus: () => true, // accept any status so we can forward it
      maxRedirects: 0,
      responseType: "json",
    });

    res.status(response.status);

    // Rewrite Set-Cookie so cookies are set for BFF origin (browser will send them to BFF)
    applySetCookies(response, res);

    // Forward response body
    res.json(response.data);
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? 502;
      const data = err.response?.data ?? { message: "Bad Gateway" };
      res.status(status).json(data);
      return;
    }
    res.status(502).json({ message: "Bad Gateway" });
  }
}
