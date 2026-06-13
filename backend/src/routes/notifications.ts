import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get(
  "/",
  h(async (req: AuthedRequest, res) => {
    let rows = db
      .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC")
      .all(req.user!.id) as Record<string, unknown>[];

    // Seed a friendly default set the first time so the screen is never empty.
    if (rows.length === 0) {
      const seeds = [
        { type: "trend", title: "Neue Trends entdeckt", body: "Quiet Luxury ist diese Woche im Aufwind." },
        { type: "recommendation", title: "Outfit-Empfehlung", body: "Wir haben 5 neue Looks für dich erstellt." },
        { type: "premium", title: "Premium-Vorteil", body: "Schalte unbegrenzte Try-Ons frei." },
        { type: "update", title: "Style Update", body: "Dein Style Score ist um 4 Punkte gestiegen." },
      ];
      const ts = now();
      const insert = db.prepare(
        "INSERT INTO notifications (id, user_id, type, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      );
      for (const s of seeds) insert.run(id(), req.user!.id, s.type, s.title, s.body, ts);
      rows = db
        .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC")
        .all(req.user!.id) as Record<string, unknown>[];
    }

    return ok(res, {
      notifications: rows.map((r) => ({
        id: r.id,
        type: r.type,
        title: r.title,
        body: r.body,
        read: !!r.read,
        createdAt: r.created_at,
      })),
      unread: rows.filter((r) => !r.read).length,
    });
  }),
);

notificationsRouter.post(
  "/:notificationId/read",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ notificationId: z.string() }).parse(req.params);
    const result = db
      .prepare("UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?")
      .run(params.notificationId, req.user!.id);
    if (result.changes === 0) throw fail.notFound();
    return ok(res, { read: true });
  }),
);

notificationsRouter.post(
  "/read-all",
  h(async (req: AuthedRequest, res) => {
    db.prepare("UPDATE notifications SET read = 1 WHERE user_id = ?").run(req.user!.id);
    return ok(res, { read: true });
  }),
);
