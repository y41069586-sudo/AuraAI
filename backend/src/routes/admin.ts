import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

function count(sql: string): number {
  return (db.prepare(sql).get() as { c: number }).c;
}

adminRouter.get(
  "/overview",
  h(async (_req, res) => {
    const revenueRow = db
      .prepare("SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE status = 'succeeded'")
      .get() as { total: number };
    return ok(res, {
      metrics: {
        users: count("SELECT COUNT(*) AS c FROM users"),
        activeSubscriptions: count("SELECT COUNT(*) AS c FROM subscriptions WHERE plan != 'free' AND status = 'active'"),
        analyses: count("SELECT COUNT(*) AS c FROM analyses"),
        generatedImages: count("SELECT COUNT(*) AS c FROM generated_images"),
        openTickets: count("SELECT COUNT(*) AS c FROM support_tickets WHERE status = 'open'"),
        revenueCents: revenueRow.total,
      },
    });
  }),
);

adminRouter.get(
  "/users",
  h(async (req, res) => {
    const query = z.object({ limit: z.coerce.number().min(1).max(200).default(50) }).parse(req.query);
    const rows = db
      .prepare(
        `SELECT u.id, u.email, u.role, u.status, u.provider, u.created_at,
                s.plan AS plan, s.status AS sub_status
         FROM users u
         LEFT JOIN subscriptions s ON s.user_id = u.id
         GROUP BY u.id
         ORDER BY u.created_at DESC LIMIT ?`,
      )
      .all(query.limit);
    return ok(res, { users: rows });
  }),
);

adminRouter.patch(
  "/users/:userId/status",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ userId: z.string() }).parse(req.params);
    const body = z.object({ status: z.enum(["active", "suspended"]) }).parse(req.body);
    const result = db
      .prepare("UPDATE users SET status = ?, updated_at = ? WHERE id = ?")
      .run(body.status, now(), params.userId);
    if (result.changes === 0) throw fail.notFound();
    audit({ userId: req.user!.id, action: "admin.user.status", entity: params.userId, meta: body });
    return ok(res, { updated: true });
  }),
);

adminRouter.get(
  "/tickets",
  h(async (_req, res) => {
    const rows = db.prepare("SELECT * FROM support_tickets ORDER BY created_at DESC LIMIT 100").all();
    return ok(res, { tickets: rows });
  }),
);

adminRouter.patch(
  "/tickets/:ticketId",
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ ticketId: z.string() }).parse(req.params);
    const body = z.object({ status: z.enum(["open", "pending", "closed"]) }).parse(req.body);
    const result = db
      .prepare("UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?")
      .run(body.status, now(), params.ticketId);
    if (result.changes === 0) throw fail.notFound();
    return ok(res, { updated: true });
  }),
);

/** Broadcast a push notification to all (or one) user. */
adminRouter.post(
  "/notifications",
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        type: z.enum(["trend", "recommendation", "premium", "update"]).default("update"),
        title: z.string().min(1).max(120),
        body: z.string().min(1).max(500),
        userId: z.string().optional(),
      })
      .parse(req.body);
    const targets = body.userId
      ? [{ id: body.userId }]
      : (db.prepare("SELECT id FROM users WHERE status = 'active'").all() as { id: string }[]);
    const ts = now();
    const insert = db.prepare(
      "INSERT INTO notifications (id, user_id, type, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    );
    const tx = db.transaction((rows: { id: string }[]) => {
      for (const r of rows) insert.run(id(), r.id, body.type, body.title, body.body, ts);
    });
    tx(targets);
    audit({ userId: req.user!.id, action: "admin.notifications.broadcast", meta: { count: targets.length } });
    return ok(res, { delivered: targets.length }, 201);
  }),
);

adminRouter.get(
  "/audit",
  h(async (_req, res) => {
    const rows = db.prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200").all();
    return ok(res, { logs: rows });
  }),
);
