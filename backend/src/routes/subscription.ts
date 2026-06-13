import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import { Subscriptions, entitlement } from "../services/repos.js";
import type { AuthedRequest } from "../types.js";
import { ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { id, now } from "../utils/ids.js";

export const subscriptionRouter = Router();
subscriptionRouter.use(requireAuth);

const PLANS = {
  monthly: { price: 1299, label: "Monatlich", currency: "EUR" },
  yearly: { price: 8999, label: "Jährlich", currency: "EUR" },
  lifetime: { price: 19999, label: "Lifetime", currency: "EUR" },
} as const;

subscriptionRouter.get(
  "/plans",
  h(async (_req, res) =>
    ok(res, {
      plans: [
        { id: "free", label: "Free", price: 0, currency: "EUR", features: ["3 Scans", "3 Generierungen"] },
        {
          id: "monthly",
          ...PLANS.monthly,
          features: ["Unbegrenzte Scans", "HD Export", "Virtual Try-On", "Trend Reports", "Style Coach"],
        },
        { id: "yearly", ...PLANS.yearly, features: ["Alles aus Monatlich", "2 Monate gratis"] },
        { id: "lifetime", ...PLANS.lifetime, features: ["Einmalzahlung", "Lebenslanger Zugang"] },
      ],
    }),
  ),
);

subscriptionRouter.get(
  "/me",
  h(async (req: AuthedRequest, res) =>
    ok(res, { subscription: Subscriptions.current(req.user!.id), entitlement: entitlement(req.user!.id) }),
  ),
);

/** Subscribe / upgrade. In production this is driven by Apple/Google receipts. */
subscriptionRouter.post(
  "/subscribe",
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        plan: z.enum(["monthly", "yearly", "lifetime"]),
        store: z.enum(["apple", "google", "stripe"]).default("stripe"),
        receipt: z.string().optional(),
      })
      .parse(req.body);

    const ts = now();
    const renews =
      body.plan === "lifetime"
        ? null
        : new Date(Date.now() + (body.plan === "yearly" ? 365 : 30) * 86400000).toISOString();
    const subId = id();
    db.prepare(
      `INSERT INTO subscriptions (id, user_id, plan, status, store, renews_at, started_at, updated_at)
       VALUES (?, ?, ?, 'active', ?, ?, ?, ?)`,
    ).run(subId, req.user!.id, body.plan, body.store, renews, ts, ts);

    const plan = PLANS[body.plan];
    db.prepare(
      `INSERT INTO payments (id, user_id, sub_id, amount, currency, status, provider, created_at)
       VALUES (?, ?, ?, ?, ?, 'succeeded', ?, ?)`,
    ).run(id(), req.user!.id, subId, plan.price, plan.currency, body.store, ts);

    audit({ userId: req.user!.id, action: "subscription.subscribe", entity: "subscription", ip: req.ip, meta: { plan: body.plan } });
    return ok(res, { subscription: Subscriptions.current(req.user!.id), entitlement: entitlement(req.user!.id) }, 201);
  }),
);

subscriptionRouter.post(
  "/cancel",
  h(async (req: AuthedRequest, res) => {
    db.prepare(
      "UPDATE subscriptions SET status = 'canceled', updated_at = ? WHERE user_id = ? AND status = 'active'",
    ).run(now(), req.user!.id);
    audit({ userId: req.user!.id, action: "subscription.cancel", ip: req.ip });
    return ok(res, { subscription: Subscriptions.current(req.user!.id) });
  }),
);

/** App Store / Play Store "Restore Purchases" flow. */
subscriptionRouter.post(
  "/restore",
  h(async (req: AuthedRequest, res) => {
    audit({ userId: req.user!.id, action: "subscription.restore", ip: req.ip });
    return ok(res, { subscription: Subscriptions.current(req.user!.id), restored: true });
  }),
);
