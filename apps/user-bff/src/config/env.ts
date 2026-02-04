import dotenv from "dotenv";
import { cleanEnv, num, str, url } from "envalid";

dotenv.config();

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ["development", "production", "test"], default: "development" }),
  PORT: num({ default: 3004 }),
  /** Main API (backend) base URL - BFF calls this server-to-server */
  MAIN_API_URL: url({ default: "http://localhost:3000" }),
  /** Allowed browser origin - user-dashboard (CORS) */
  ALLOWED_ORIGIN: url({ default: "http://localhost:3002" }),
});
