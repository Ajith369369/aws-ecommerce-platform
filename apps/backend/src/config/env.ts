import dotenv from "dotenv";
import { bool, cleanEnv, num, str, url } from "envalid";

// Load environment variables
dotenv.config();

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ["development", "production", "test"], default: "development" }),
  PORT: num({ default: 3000 }),
  API_URL: url({ default: "http://localhost:3000" }),
  FRONTEND_URL: url({ default: "http://localhost:3001" }),

  // Database
  MONGODB_URI: str(),

  // Redis (support both URL and separate config)
  REDIS_URL: str({ default: "" }),
  REDIS_HOST: str({ default: "localhost" }),
  REDIS_PORT: num({ default: 6379 }),
  REDIS_PASSWORD: str({ default: "" }),
  REDIS_TLS: bool({ default: false }),

  // AWS
  AWS_REGION: str({ default: "us-east-1" }),
  AWS_S3_BUCKET_NAME: str(),
  AWS_ACCESS_KEY_ID: str(),
  AWS_SECRET_ACCESS_KEY: str(),

  // CloudWatch
  AWS_CLOUDWATCH_LOG_GROUP: str({ default: "/aws/ecs/ecommerce-backend" }),
  AWS_CLOUDWATCH_METRICS_NAMESPACE: str({ default: "ECommerceAPI" }),

  // JWT
  JWT_PRIVATE_KEY: str(),
  JWT_PUBLIC_KEY: str(),
  JWT_EXPIRES_IN: str({ default: "15m" }),
  JWT_REFRESH_SECRET: str(),
  JWT_REFRESH_EXPIRES_IN: str({ default: "7d" }),

  // External APIs
  EXTERNAL_API_BASE_URL: str({ default: "https://fakestoreapi.com" }),
  WEBHOOK_SECRET: str({ default: "" }),

  // Logging
  LOG_LEVEL: str({ choices: ["debug", "info", "warn", "error"], default: "info" }),
});
