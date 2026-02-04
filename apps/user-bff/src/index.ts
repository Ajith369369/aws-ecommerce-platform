import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import "express-async-errors";
import helmet from "helmet";
import { env } from "./config/env";
import { proxyToMainApi } from "./proxy";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.ALLOWED_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(compression());

app.get("/api/v1/health", (_req, res) => {
  res.json({ status: "ok", service: "user-bff" });
});

app.use("/api/v1", (req, res) => proxyToMainApi(req, res));

const server = app.listen(env.PORT, () => {
  console.info(`user-bff listening on port ${env.PORT} (allowed origin: ${env.ALLOWED_ORIGIN})`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
