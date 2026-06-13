import { db } from "../db/index.js";
import { config } from "../config.js";
import { id, now, referralCode } from "../utils/ids.js";

export interface UserRow {
  id: string;
  email: string | null;
  password_hash: string | null;
  provider: string;
  role: "user" | "admin";
  email_verified: number;
  two_factor: number;
  is_guest: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export const Users = {
  byId: (uid: string) =>
    db.prepare("SELECT * FROM users WHERE id = ?").get(uid) as UserRow | undefined,
  byEmail: (email: string) =>
    db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase()) as
      | UserRow
      | undefined,
  create: (data: {
    email: string | null;
    passwordHash: string | null;
    provider?: string;
    role?: "user" | "admin";
    isGuest?: boolean;
    emailVerified?: boolean;
  }): UserRow => {
    const ts = now();
    const uid = id();
    db.prepare(
      `INSERT INTO users (id, email, password_hash, provider, role, email_verified, is_guest, status, created_at, updated_at)
       VALUES (@id, @email, @password_hash, @provider, @role, @email_verified, @is_guest, 'active', @created_at, @updated_at)`,
    ).run({
      id: uid,
      email: data.email?.toLowerCase() ?? null,
      password_hash: data.passwordHash,
      provider: data.provider ?? "email",
      role: data.role ?? "user",
      email_verified: data.emailVerified ? 1 : 0,
      is_guest: data.isGuest ? 1 : 0,
      created_at: ts,
      updated_at: ts,
    });
    return Users.byId(uid)!;
  },
  setStatus: (uid: string, status: string) =>
    db.prepare("UPDATE users SET status = ?, updated_at = ? WHERE id = ?").run(status, now(), uid),
  delete: (uid: string) => db.prepare("DELETE FROM users WHERE id = ?").run(uid),
};

export function bootstrapUser(user: UserRow, displayName?: string) {
  const ts = now();
  db.prepare(
    `INSERT OR IGNORE INTO profiles (user_id, display_name, username, member_since, updated_at)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(user.id, displayName ?? "AURA Member", null, ts, ts);
  db.prepare(`INSERT OR IGNORE INTO settings (user_id, updated_at) VALUES (?, ?)`).run(
    user.id,
    ts,
  );
  db.prepare(
    `INSERT OR IGNORE INTO subscriptions (id, user_id, plan, status, started_at, updated_at)
     VALUES (?, ?, 'free', 'active', ?, ?)`,
  ).run(id(), user.id, ts, ts);
  db.prepare(
    `INSERT OR IGNORE INTO referrals (id, user_id, code, created_at) VALUES (?, ?, ?, ?)`,
  ).run(id(), user.id, referralCode(), ts);
}

export const Subscriptions = {
  current: (uid: string) =>
    db
      .prepare(
        "SELECT * FROM subscriptions WHERE user_id = ? ORDER BY started_at DESC LIMIT 1",
      )
      .get(uid) as
      | { id: string; plan: string; status: string; renews_at: string | null }
      | undefined,
  isPremium: (uid: string): boolean => {
    const sub = Subscriptions.current(uid);
    return !!sub && sub.plan !== "free" && sub.status === "active";
  },
};

export interface Entitlement {
  premium: boolean;
  scansUsed: number;
  scansLimit: number;
  generationsUsed: number;
  generationsLimit: number;
  canScan: boolean;
  canGenerate: boolean;
}

export function entitlement(uid: string): Entitlement {
  const premium = Subscriptions.isPremium(uid);
  const scansUsed = (
    db.prepare("SELECT COUNT(*) AS c FROM analyses WHERE user_id = ?").get(uid) as { c: number }
  ).c;
  const generationsUsed = (
    db
      .prepare("SELECT COUNT(*) AS c FROM generated_images WHERE user_id = ? AND kind = 'look'")
      .get(uid) as { c: number }
  ).c;
  const scansLimit = premium ? Infinity : config.limits.freeScans;
  const generationsLimit = premium ? Infinity : config.limits.freeGenerations;
  return {
    premium,
    scansUsed,
    scansLimit,
    generationsUsed,
    generationsLimit,
    canScan: premium || scansUsed < scansLimit,
    canGenerate: premium || generationsUsed < generationsLimit,
  };
}
