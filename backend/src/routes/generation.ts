import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { audit } from "../services/audit.js";
import { generateLooks } from "../services/aiEngine.js";
import { entitlement } from "../services/repos.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const generationRouter = Router();
generationRouter.use(requireAuth);

generationRouter.post(
  "/",
  aiLimiter,
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        analysisId: z.string().optional(),
        count: z.union([z.literal(5), z.literal(10), z.literal(20)]).default(5),
        baseStyle: z.string().optional(),
      })
      .parse(req.body);

    const ent = entitlement(req.user!.id);
    if (!ent.canGenerate) {
      throw fail.payment(
        `Kostenloses Generierungs-Limit (${ent.generationsLimit}) erreicht. Upgrade auf Premium.`,
      );
    }
    // Free users cannot request large batches.
    const count = ent.premium ? body.count : Math.min(body.count, ent.generationsLimit - ent.generationsUsed);
    if (count <= 0) throw fail.payment("Generierungs-Limit erreicht.");

    const seed = body.analysisId ?? `${req.user!.id}:${Date.now()}`;
    const looks = generateLooks({ seed, count, baseStyle: body.baseStyle });

    const insert = db.prepare(
      `INSERT INTO generated_images (id, user_id, analysis_id, prompt, style, url, kind, meta, created_at)
       VALUES (@id, @user_id, @analysis_id, @prompt, @style, @url, 'look', @meta, @created_at)`,
    );
    const stored = looks.map((look) => {
      const imageId = id();
      insert.run({
        id: imageId,
        user_id: req.user!.id,
        analysis_id: body.analysisId ?? null,
        prompt: look.prompt,
        style: look.style,
        url: look.url,
        meta: JSON.stringify({ palette: look.palette }),
        created_at: now(),
      });
      return { ...look, id: imageId, kind: "look" as const };
    });

    audit({ userId: req.user!.id, action: "generation.create", entity: "generated_image", ip: req.ip, meta: { count } });
    return ok(res, { looks: stored, entitlement: entitlement(req.user!.id) }, 201);
  }),
);

generationRouter.get(
  "/",
  h(async (req: AuthedRequest, res) => {
    const rows = db
      .prepare("SELECT * FROM generated_images WHERE user_id = ? ORDER BY created_at DESC LIMIT 100")
      .all(req.user!.id) as Record<string, unknown>[];
    return ok(res, {
      images: rows.map((r) => ({
        id: r.id,
        url: r.url,
        style: r.style,
        kind: r.kind,
        meta: JSON.parse(String(r.meta ?? "{}")),
        createdAt: r.created_at,
      })),
    });
  }),
);
