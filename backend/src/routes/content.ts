import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import { STYLE_CATEGORIES } from "../services/aiEngine.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const contentRouter = Router();

// ---- Style feed (public-ish, optional auth) ----
contentRouter.get(
  "/feed",
  h(async (_req, res) => {
    const feed = STYLE_CATEGORIES.map((style, i) => ({
      id: `feed_${i}`,
      style,
      title: `${style} Inspiration`,
      subtitle: i % 2 === 0 ? "Tägliche Trends" : "Beliebte Styles",
      image: `https://picsum.photos/seed/aura-feed-${i}/640/800`,
      likes: 120 + ((i * 37) % 900),
    }));
    return ok(res, { feed });
  }),
);

contentRouter.use(requireAuth);

// ---- Saved looks ----
contentRouter.get(
  "/saved",
  h(async (req: AuthedRequest, res) => {
    const query = z
      .object({ folder: z.string().optional(), q: z.string().optional() })
      .parse(req.query);
    let sql = "SELECT * FROM saved_looks WHERE user_id = ?";
    const args: unknown[] = [req.user!.id];
    if (query.folder) {
      sql += " AND folder = ?";
      args.push(query.folder);
    }
    if (query.q) {
      sql += " AND (title LIKE ? OR tags LIKE ?)";
      args.push(`%${query.q}%`, `%${query.q}%`);
    }
    sql += " ORDER BY created_at DESC";
    const rows = db.prepare(sql).all(...args) as Record<string, unknown>[];
    return ok(res, {
      looks: rows.map((r) => ({
        id: r.id,
        imageId: r.image_id,
        title: r.title,
        folder: r.folder,
        tags: JSON.parse(String(r.tags ?? "[]")),
        createdAt: r.created_at,
      })),
      folders: (
        db
          .prepare("SELECT DISTINCT folder FROM saved_looks WHERE user_id = ?")
          .all(req.user!.id) as { folder: string }[]
      ).map((f) => f.folder),
    });
  }),
);

contentRouter.post(
  "/saved",
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        imageId: z.string().optional(),
        title: z.string().max(80).optional(),
        folder: z.string().max(40).default("Default"),
        tags: z.array(z.string()).max(12).default([]),
      })
      .parse(req.body);
    const lookId = id();
    db.prepare(
      `INSERT INTO saved_looks (id, user_id, image_id, title, folder, tags, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      lookId,
      req.user!.id,
      body.imageId ?? null,
      body.title ?? "Gespeicherter Look",
      body.folder,
      JSON.stringify(body.tags),
      now(),
    );
    audit({ userId: req.user!.id, action: "saved.create", ip: req.ip });
    return ok(res, { id: lookId }, 201);
  }),
);

contentRouter.delete(
  "/saved/:lookId",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ lookId: z.string() }).parse(req.params);
    const result = db
      .prepare("DELETE FROM saved_looks WHERE id = ? AND user_id = ?")
      .run(params.lookId, req.user!.id);
    if (result.changes === 0) throw fail.notFound();
    return ok(res, { deleted: true });
  }),
);

// ---- Referrals ----
contentRouter.get(
  "/referral",
  h(async (req: AuthedRequest, res) => {
    const row = db.prepare("SELECT * FROM referrals WHERE user_id = ? LIMIT 1").get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    const redeemed = (
      db
        .prepare("SELECT COUNT(*) AS c FROM referrals WHERE user_id = ? AND redeemed_by IS NOT NULL")
        .get(req.user!.id) as { c: number }
    ).c;
    return ok(res, { code: row?.code ?? null, redeemed });
  }),
);
