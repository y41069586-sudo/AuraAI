import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { audit } from "../services/audit.js";
import { analyzeOutfit } from "../services/aiEngine.js";
import { entitlement } from "../services/repos.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const analysisRouter = Router();
analysisRouter.use(requireAuth);

function rowToAnalysis(row: Record<string, unknown>) {
  return {
    id: row.id,
    outfitType: row.outfit_type,
    styleDirection: row.style_direction,
    colors: JSON.parse(String(row.colors ?? "[]")),
    occasion: row.occasion,
    scores: {
      style: row.style_score,
      color: row.color_score,
      fit: row.fit_score,
      trend: row.trend_score,
    },
    recommendations: JSON.parse(String(row.recommendations ?? "{}")),
    summary: row.summary,
    createdAt: row.created_at,
  };
}

analysisRouter.post(
  "/",
  aiLimiter,
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({ photoId: z.string().optional(), preferredStyles: z.array(z.string()).optional() })
      .parse(req.body);

    const ent = entitlement(req.user!.id);
    if (!ent.canScan) {
      throw fail.payment(
        `Kostenloses Scan-Limit (${ent.scansLimit}) erreicht. Upgrade auf Premium für unbegrenzte Analysen.`,
      );
    }

    if (body.photoId) {
      const photo = db
        .prepare("SELECT consent FROM photos WHERE id = ? AND user_id = ?")
        .get(body.photoId, req.user!.id) as { consent: number } | undefined;
      if (!photo) throw fail.notFound("Foto nicht gefunden");
      if (!photo.consent) throw fail.badRequest("Einwilligung zur Bildanalyse fehlt");
    }

    const seed = body.photoId ?? `${req.user!.id}:${Date.now()}`;
    const result = analyzeOutfit({ seed, preferredStyles: body.preferredStyles });
    const analysisId = id();
    db.prepare(
      `INSERT INTO analyses
        (id, user_id, photo_id, outfit_type, style_direction, colors, occasion,
         style_score, color_score, fit_score, trend_score, recommendations, summary, created_at)
       VALUES
        (@id, @user_id, @photo_id, @outfit_type, @style_direction, @colors, @occasion,
         @style_score, @color_score, @fit_score, @trend_score, @recommendations, @summary, @created_at)`,
    ).run({
      id: analysisId,
      user_id: req.user!.id,
      photo_id: body.photoId ?? null,
      outfit_type: result.outfitType,
      style_direction: result.styleDirection,
      colors: JSON.stringify(result.colors),
      occasion: result.occasion,
      style_score: result.scores.style,
      color_score: result.scores.color,
      fit_score: result.scores.fit,
      trend_score: result.scores.trend,
      recommendations: JSON.stringify(result.recommendations),
      summary: result.summary,
      created_at: now(),
    });
    audit({ userId: req.user!.id, action: "analysis.create", entity: "analysis", ip: req.ip });

    return ok(
      res,
      {
        analysis: { id: analysisId, createdAt: now(), ...result },
        entitlement: entitlement(req.user!.id),
      },
      201,
    );
  }),
);

analysisRouter.get(
  "/",
  h(async (req: AuthedRequest, res) => {
    const rows = db
      .prepare("SELECT * FROM analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 50")
      .all(req.user!.id) as Record<string, unknown>[];
    return ok(res, { analyses: rows.map(rowToAnalysis) });
  }),
);

analysisRouter.get(
  "/:analysisId",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ analysisId: z.string() }).parse(req.params);
    const row = db
      .prepare("SELECT * FROM analyses WHERE id = ? AND user_id = ?")
      .get(params.analysisId, req.user!.id) as Record<string, unknown> | undefined;
    if (!row) throw fail.notFound("Analyse nicht gefunden");
    return ok(res, { analysis: rowToAnalysis(row) });
  }),
);
