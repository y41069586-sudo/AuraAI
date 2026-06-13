import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { audit } from "../services/audit.js";
import { renderTryOn } from "../services/aiEngine.js";
import { Subscriptions } from "../services/repos.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const tryOnRouter = Router();
tryOnRouter.use(requireAuth);

tryOnRouter.post(
  "/",
  aiLimiter,
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        photoId: z.string().optional(),
        items: z.array(z.string()).min(1, "Mindestens ein Kleidungsstück wählen"),
      })
      .parse(req.body);

    // Virtual try-on is a premium feature.
    if (!Subscriptions.isPremium(req.user!.id)) {
      throw fail.payment("Virtuelle Anprobe ist ein Premium-Feature.");
    }

    const seed = body.photoId ?? `${req.user!.id}:tryon`;
    const result = renderTryOn({ seed, items: body.items });

    const imageId = id();
    db.prepare(
      `INSERT INTO generated_images (id, user_id, prompt, style, url, kind, meta, created_at)
       VALUES (@id, @user_id, @prompt, @style, @url, 'tryon', @meta, @created_at)`,
    ).run({
      id: imageId,
      user_id: req.user!.id,
      prompt: `Virtual try-on: ${body.items.join(", ")}`,
      style: "Try-On",
      url: result.url,
      meta: JSON.stringify({ items: result.items, fitConfidence: result.fitConfidence }),
      created_at: now(),
    });

    audit({ userId: req.user!.id, action: "tryon.create", entity: "generated_image", ip: req.ip });
    return ok(res, { tryOn: { ...result, id: imageId } }, 201);
  }),
);
