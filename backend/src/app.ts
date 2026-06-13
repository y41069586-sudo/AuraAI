import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { initDb } from "./db/index.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { globalLimiter } from "./middleware/rateLimit.js";
import { adminRouter } from "./routes/admin.js";
import { analysisRouter } from "./routes/analysis.js";
import { authRouter } from "./routes/auth.js";
import { contentRouter } from "./routes/content.js";
import { generationRouter } from "./routes/generation.js";
import { legalRouter } from "./routes/legal.js";
import { notificationsRouter } from "./routes/notifications.js";
import { profileRouter } from "./routes/profile.js";
import { subscriptionRouter } from "./routes/subscription.js";
import { supportRouter } from "./routes/support.js";
import { tryOnRouter } from "./routes/tryon.js";
import { uploadRouter } from "./routes/upload.js";

export function createApp() {
  initDb();
  const app = express();

  app.set("trust proxy", 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: config.cors.origins.includes("*") ? true : config.cors.origins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(globalLimiter);

  // Static, securely-served uploads.
  app.use("/uploads", express.static(config.uploads.dir, { maxAge: "7d", index: false }));

  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "aura-ai-backend", version: "1.0.0", env: config.env }),
  );

  const api = express.Router();
  api.use("/auth", authRouter);
  api.use("/upload", uploadRouter);
  api.use("/analysis", analysisRouter);
  api.use("/generation", generationRouter);
  api.use("/tryon", tryOnRouter);
  api.use("/subscription", subscriptionRouter);
  api.use("/notifications", notificationsRouter);
  api.use("/profile", profileRouter);
  api.use("/content", contentRouter);
  api.use("/support", supportRouter);
  api.use("/legal", legalRouter);
  api.use("/admin", adminRouter);
  app.use("/api/v1", api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
