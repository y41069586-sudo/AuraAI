import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const supportRouter = Router();

const FAQ = [
  {
    q: "Wie analysiert AURA AI meinen Stil?",
    a: "Wir nutzen eine Vision-Pipeline, die Outfit, Farben, Passform und Trend-Fit bewertet. Vor jeder Analyse holen wir deine Einwilligung ein.",
  },
  {
    q: "Bleibt meine Identität bei generierten Looks erhalten?",
    a: "Ja. Die Bildgenerierung bewahrt Gesicht und Identität und tauscht nur Kleidung und Styling aus.",
  },
  { q: "Wie kündige ich Premium?", a: "Unter Einstellungen → Abonnement oder direkt im App Store / Play Store." },
  { q: "Wie lösche ich mein Konto?", a: "Einstellungen → Datenschutz → Kontolöschung. Alle Daten werden sofort entfernt." },
];

supportRouter.get("/faq", (_req, res) => ok(res, { faq: FAQ }));

supportRouter.post(
  "/tickets",
  optionalAuth,
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        category: z.enum(["general", "bug", "feature", "billing"]).default("general"),
        subject: z.string().min(3).max(120),
        message: z.string().min(5).max(4000),
        email: z.string().email().optional(),
      })
      .parse(req.body);
    const ticketId = id();
    const ts = now();
    db.prepare(
      `INSERT INTO support_tickets (id, user_id, category, subject, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'open', ?, ?)`,
    ).run(ticketId, req.user?.id ?? null, body.category, body.subject, body.message, ts, ts);
    audit({ userId: req.user?.id, action: "support.ticket.create", entity: "support_ticket", ip: req.ip });
    return ok(res, { id: ticketId, status: "open" }, 201);
  }),
);

supportRouter.get(
  "/tickets",
  requireAuth,
  h(async (req: AuthedRequest, res) => {
    const rows = db
      .prepare("SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC")
      .all(req.user!.id);
    return ok(res, { tickets: rows });
  }),
);

supportRouter.get(
  "/tickets/:ticketId",
  requireAuth,
  h(async (req: AuthedRequest, res) => {
    const params = z.object({ ticketId: z.string() }).parse(req.params);
    const row = db
      .prepare("SELECT * FROM support_tickets WHERE id = ? AND user_id = ?")
      .get(params.ticketId, req.user!.id);
    if (!row) throw fail.notFound();
    return ok(res, { ticket: row });
  }),
);
