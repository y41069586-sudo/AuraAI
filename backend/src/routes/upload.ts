import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { config } from "../config.js";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import { estimateQuality } from "../services/aiEngine.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploads.dir),
  filename: (_req, file, cb) => cb(null, `${id()}${path.extname(file.originalname) || ".jpg"}`),
});

const upload = multer({
  storage,
  limits: { fileSize: config.uploads.maxBytes, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      cb(new Error("Nicht unterstütztes Dateiformat"));
      return;
    }
    cb(null, true);
  },
});

export const uploadRouter = Router();
uploadRouter.use(requireAuth);

uploadRouter.post(
  "/",
  upload.array("photos", 6),
  h(async (req: AuthedRequest, res) => {
    const files = (req.files as Express.Multer.File[]) ?? [];
    if (files.length === 0) throw fail.badRequest("Keine Datei empfangen");
    // DSGVO: explicit consent is required before any image is analyzed.
    const consent = String(req.body?.consent ?? "false") === "true";
    if (!consent) throw fail.badRequest("Einwilligung zur Bildanalyse erforderlich");

    const created = files.map((f) => {
      const photoId = id();
      const quality = estimateQuality(f.filename);
      db.prepare(
        `INSERT INTO photos (id, user_id, filename, mime_type, size_bytes, quality_score, consent, created_at)
         VALUES (@id, @user_id, @filename, @mime_type, @size_bytes, @quality_score, 1, @created_at)`,
      ).run({
        id: photoId,
        user_id: req.user!.id,
        filename: f.filename,
        mime_type: f.mimetype,
        size_bytes: f.size,
        quality_score: quality,
        created_at: now(),
      });
      return {
        id: photoId,
        url: `/uploads/${f.filename}`,
        sizeBytes: f.size,
        qualityScore: quality,
      };
    });

    audit({ userId: req.user!.id, action: "upload.create", entity: "photo", ip: req.ip });
    return ok(res, { photos: created }, 201);
  }),
);

uploadRouter.get(
  "/",
  h(async (req: AuthedRequest, res) => {
    const rows = db
      .prepare("SELECT id, filename, quality_score, created_at FROM photos WHERE user_id = ? ORDER BY created_at DESC")
      .all(req.user!.id);
    return ok(res, { photos: rows });
  }),
);

uploadRouter.delete(
  "/:photoId",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ photoId: z.string() }).parse(req.params);
    const row = db
      .prepare("SELECT filename FROM photos WHERE id = ? AND user_id = ?")
      .get(params.photoId, req.user!.id) as { filename: string } | undefined;
    if (!row) throw fail.notFound("Foto nicht gefunden");
    const filePath = path.join(config.uploads.dir, row.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    db.prepare("DELETE FROM photos WHERE id = ?").run(params.photoId);
    audit({ userId: req.user!.id, action: "upload.delete", entity: "photo", ip: req.ip });
    return ok(res, { deleted: true });
  }),
);
