import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  env: process.env.NODE_ENV ?? "development",
  port: num(process.env.PORT, 4000),
  /**
   * JWT secrets. In production these MUST be provided via environment variables.
   * The development defaults exist purely so the project runs out of the box.
   */
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret-change-me",
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? "dev-refresh-secret-change-me",
    accessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    refreshTtl: process.env.JWT_REFRESH_TTL ?? "30d",
  },
  db: {
    file: process.env.DATABASE_FILE ?? path.join(__dirname, "..", "data", "aura.db"),
  },
  uploads: {
    dir: process.env.UPLOAD_DIR ?? path.join(__dirname, "..", "data", "uploads"),
    maxBytes: num(process.env.UPLOAD_MAX_BYTES, 12 * 1024 * 1024), // 12 MB
  },
  cors: {
    origins: (process.env.CORS_ORIGINS ?? "*").split(",").map((s) => s.trim()),
  },
  limits: {
    freeScans: num(process.env.FREE_SCANS, 3),
    freeGenerations: num(process.env.FREE_GENERATIONS, 3),
  },
} as const;

export const isProd = config.env === "production";
