import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { audit } from "../services/audit.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../services/tokens.js";
import { Users, bootstrapUser } from "../services/repos.js";
import { requireAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import type { AuthedRequest, AuthUser } from "../types.js";
import { fail, ok } from "../utils/http.js";
import { h } from "../utils/handler.js";
import { now } from "../utils/ids.js";

export const authRouter = Router();
authRouter.use(authLimiter);

const credentials = z.object({
  email: z.string().email("Ungültige E-Mail"),
  password: z.string().min(8, "Mindestens 8 Zeichen"),
});

function toAuthUser(row: {
  id: string;
  email: string | null;
  role: "user" | "admin";
  is_guest: number;
}): AuthUser {
  return { id: row.id, email: row.email, role: row.role, isGuest: !!row.is_guest };
}

function issueTokens(user: AuthUser) {
  return { accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) };
}

authRouter.post(
  "/register",
  h(async (req, res) => {
    const body = z
      .object({ ...credentials.shape, displayName: z.string().min(1).max(60).optional() })
      .parse(req.body);
    if (Users.byEmail(body.email)) throw fail.conflict("E-Mail bereits registriert");
    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = Users.create({ email: body.email, passwordHash });
    bootstrapUser(user, body.displayName);
    audit({ userId: user.id, action: "auth.register", ip: req.ip });
    const authUser = toAuthUser(user);
    return ok(res, { user: authUser, ...issueTokens(authUser), emailVerificationSent: true }, 201);
  }),
);

authRouter.post(
  "/login",
  h(async (req, res) => {
    const body = credentials.parse(req.body);
    const user = Users.byEmail(body.email);
    if (!user?.password_hash) throw fail.unauthorized("E-Mail oder Passwort falsch");
    if (user.status !== "active") throw fail.forbidden("Konto deaktiviert");
    const valid = await bcrypt.compare(body.password, user.password_hash);
    if (!valid) {
      audit({ userId: user.id, action: "auth.login.failed", ip: req.ip });
      throw fail.unauthorized("E-Mail oder Passwort falsch");
    }
    audit({ userId: user.id, action: "auth.login", ip: req.ip });
    const authUser = toAuthUser(user);
    return ok(res, { user: authUser, ...issueTokens(authUser) });
  }),
);

/** OAuth stub for Google / Apple sign-in (token exchange done client-side). */
authRouter.post(
  "/oauth/:provider",
  h(async (req, res) => {
    const provider = z.enum(["google", "apple"]).parse(req.params.provider);
    const body = z.object({ email: z.string().email(), name: z.string().optional() }).parse(req.body);
    let user = Users.byEmail(body.email);
    if (!user) {
      user = Users.create({ email: body.email, passwordHash: null, provider, emailVerified: true });
      bootstrapUser(user, body.name);
    }
    audit({ userId: user.id, action: `auth.oauth.${provider}`, ip: req.ip });
    const authUser = toAuthUser(user);
    return ok(res, { user: authUser, ...issueTokens(authUser) });
  }),
);

/** Guest mode – limited entitlements, no email. */
authRouter.post(
  "/guest",
  h(async (req, res) => {
    const user = Users.create({ email: null, passwordHash: null, provider: "guest", isGuest: true });
    bootstrapUser(user, "Gast");
    audit({ userId: user.id, action: "auth.guest", ip: req.ip });
    const authUser = toAuthUser(user);
    return ok(res, { user: authUser, ...issueTokens(authUser) }, 201);
  }),
);

authRouter.post(
  "/refresh",
  h(async (req, res) => {
    const body = z.object({ refreshToken: z.string() }).parse(req.body);
    let decoded: { id: string };
    try {
      decoded = verifyRefreshToken(body.refreshToken);
    } catch {
      throw fail.unauthorized("Refresh-Token ungültig");
    }
    const user = Users.byId(decoded.id);
    if (!user) throw fail.unauthorized();
    const authUser = toAuthUser(user);
    return ok(res, issueTokens(authUser));
  }),
);

authRouter.post(
  "/forgot-password",
  h(async (req, res) => {
    z.object({ email: z.string().email() }).parse(req.body);
    // Always 200 to avoid account enumeration.
    return ok(res, { sent: true, message: "Falls ein Konto existiert, wurde eine E-Mail gesendet." });
  }),
);

authRouter.post(
  "/verify-email",
  h(async (req, res) => {
    const body = z.object({ token: z.string() }).parse(req.body);
    // Demo flow: the verification token is the user id.
    const user = Users.byId(body.token);
    if (!user) throw fail.badRequest("Verifizierungstoken ungültig");
    db.prepare("UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?").run(
      now(),
      user.id,
    );
    audit({ userId: user.id, action: "auth.email_verified" });
    return ok(res, { verified: true });
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  h(async (req: AuthedRequest, res) => {
    const user = Users.byId(req.user!.id);
    if (!user) throw fail.notFound();
    return ok(res, { user: toAuthUser(user) });
  }),
);

authRouter.post("/logout", requireAuth, (req: AuthedRequest, res) => {
  audit({ userId: req.user!.id, action: "auth.logout", ip: req.ip });
  return ok(res, { success: true });
});

authRouter.delete(
  "/account",
  requireAuth,
  h(async (req: AuthedRequest, res) => {
    // DSGVO Art. 17 – right to erasure. Cascades remove all related data.
    audit({ userId: req.user!.id, action: "account.delete", ip: req.ip });
    Users.delete(req.user!.id);
    return ok(res, { deleted: true });
  }),
);
