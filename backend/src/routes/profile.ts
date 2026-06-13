import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { audit } from "../services/audit.js";
import { Subscriptions } from "../services/repos.js";
import type { AuthedRequest } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { now } from "../utils/ids.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);

profileRouter.get(
  "/",
  h(async (req: AuthedRequest, res) => {
    const profile = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    const user = db
      .prepare("SELECT id, email, provider, email_verified, created_at FROM users WHERE id = ?")
      .get(req.user!.id) as Record<string, unknown> | undefined;
    if (!profile || !user) throw fail.notFound();
    return ok(res, {
      profile: {
        userId: req.user!.id,
        email: user.email,
        displayName: profile.display_name,
        username: profile.username,
        avatarUrl: profile.avatar_url,
        bio: profile.bio,
        stylePreferences: JSON.parse(String(profile.style_preferences ?? "[]")),
        memberSince: profile.member_since,
        emailVerified: !!user.email_verified,
      },
      subscription: Subscriptions.current(req.user!.id),
    });
  }),
);

profileRouter.patch(
  "/",
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        displayName: z.string().min(1).max(60).optional(),
        username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_.]+$/).optional(),
        bio: z.string().max(280).optional(),
        avatarUrl: z.string().url().optional(),
        stylePreferences: z.array(z.string()).max(20).optional(),
      })
      .parse(req.body);

    if (body.username) {
      const taken = db
        .prepare("SELECT user_id FROM profiles WHERE username = ? AND user_id != ?")
        .get(body.username, req.user!.id);
      if (taken) throw fail.conflict("Benutzername bereits vergeben");
    }

    const current = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    db.prepare(
      `UPDATE profiles SET display_name = @display_name, username = @username, bio = @bio,
        avatar_url = @avatar_url, style_preferences = @style_preferences, updated_at = @updated_at
       WHERE user_id = @user_id`,
    ).run({
      user_id: req.user!.id,
      display_name: body.displayName ?? current?.display_name ?? null,
      username: body.username ?? current?.username ?? null,
      bio: body.bio ?? current?.bio ?? null,
      avatar_url: body.avatarUrl ?? current?.avatar_url ?? null,
      style_preferences: body.stylePreferences
        ? JSON.stringify(body.stylePreferences)
        : (current?.style_preferences ?? "[]"),
      updated_at: now(),
    });
    audit({ userId: req.user!.id, action: "profile.update", ip: req.ip });
    return ok(res, { updated: true });
  }),
);

// ---- Settings ----
profileRouter.get(
  "/settings",
  h(async (req: AuthedRequest, res) => {
    const s = db.prepare("SELECT * FROM settings WHERE user_id = ?").get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    if (!s) throw fail.notFound();
    return ok(res, {
      settings: {
        language: s.language,
        darkMode: !!s.dark_mode,
        pushEnabled: !!s.push_enabled,
        marketingConsent: !!s.marketing_consent,
        trackingConsent: !!s.tracking_consent,
        cameraQuality: s.camera_quality,
        storagePolicy: s.storage_policy,
      },
    });
  }),
);

profileRouter.patch(
  "/settings",
  h(async (req: AuthedRequest, res) => {
    const body = z
      .object({
        language: z.enum(["de", "en", "fr", "es"]).optional(),
        darkMode: z.boolean().optional(),
        pushEnabled: z.boolean().optional(),
        marketingConsent: z.boolean().optional(),
        trackingConsent: z.boolean().optional(),
        cameraQuality: z.enum(["low", "medium", "high"]).optional(),
        storagePolicy: z.enum(["minimal", "standard", "extended"]).optional(),
      })
      .parse(req.body);
    const s = db.prepare("SELECT * FROM settings WHERE user_id = ?").get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    if (!s) throw fail.notFound();
    const bool = (v: boolean | undefined, fallback: unknown) => (v === undefined ? fallback : v ? 1 : 0);
    db.prepare(
      `UPDATE settings SET language=@language, dark_mode=@dark_mode, push_enabled=@push_enabled,
        marketing_consent=@marketing_consent, tracking_consent=@tracking_consent,
        camera_quality=@camera_quality, storage_policy=@storage_policy, updated_at=@updated_at
       WHERE user_id=@user_id`,
    ).run({
      user_id: req.user!.id,
      language: body.language ?? s.language,
      dark_mode: bool(body.darkMode, s.dark_mode),
      push_enabled: bool(body.pushEnabled, s.push_enabled),
      marketing_consent: bool(body.marketingConsent, s.marketing_consent),
      tracking_consent: bool(body.trackingConsent, s.tracking_consent),
      camera_quality: body.cameraQuality ?? s.camera_quality,
      storage_policy: body.storagePolicy ?? s.storage_policy,
      updated_at: now(),
    });
    audit({ userId: req.user!.id, action: "settings.update", ip: req.ip });
    return ok(res, { updated: true });
  }),
);

// ---- DSGVO: data access & export ----
profileRouter.get(
  "/data-export",
  h(async (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const tables = [
      "users",
      "profiles",
      "settings",
      "photos",
      "analyses",
      "generated_images",
      "saved_looks",
      "subscriptions",
      "payments",
      "notifications",
      "referrals",
      "support_tickets",
    ];
    const dump: Record<string, unknown> = {};
    for (const t of tables) {
      const col = t === "users" ? "id" : "user_id";
      dump[t] = db.prepare(`SELECT * FROM ${t} WHERE ${col} = ?`).all(uid);
    }
    audit({ userId: uid, action: "gdpr.export", ip: req.ip });
    return ok(res, { export: dump, generatedAt: now() });
  }),
);
