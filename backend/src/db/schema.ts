/**
 * AURA AI – relational schema.
 *
 * Implemented with SQLite for zero-config local development. The schema maps
 * 1:1 to the documented data model (users, profiles, photos, analyses,
 * generated_images, saved_looks, subscriptions, payments, notifications,
 * referrals, support_tickets, audit_logs, settings).
 */
export const SCHEMA_SQL = /* sql */ `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id              TEXT PRIMARY KEY,
  email           TEXT UNIQUE,
  password_hash   TEXT,
  provider        TEXT NOT NULL DEFAULT 'email',     -- email | google | apple | guest
  role            TEXT NOT NULL DEFAULT 'user',       -- user | admin
  email_verified  INTEGER NOT NULL DEFAULT 0,
  two_factor      INTEGER NOT NULL DEFAULT 0,
  is_guest        INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active',     -- active | suspended | deleted
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id          TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name     TEXT,
  username         TEXT UNIQUE,
  avatar_url       TEXT,
  bio              TEXT,
  style_preferences TEXT NOT NULL DEFAULT '[]',       -- JSON array of style categories
  member_since     TEXT,
  updated_at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  user_id           TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  language          TEXT NOT NULL DEFAULT 'de',        -- de | en | fr | es
  dark_mode         INTEGER NOT NULL DEFAULT 1,
  push_enabled      INTEGER NOT NULL DEFAULT 1,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  tracking_consent  INTEGER NOT NULL DEFAULT 0,
  camera_quality    TEXT NOT NULL DEFAULT 'high',
  storage_policy    TEXT NOT NULL DEFAULT 'standard',
  updated_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS photos (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename      TEXT NOT NULL,
  mime_type     TEXT NOT NULL,
  size_bytes    INTEGER NOT NULL,
  width         INTEGER,
  height        INTEGER,
  quality_score REAL,
  consent       INTEGER NOT NULL DEFAULT 0,           -- DSGVO: consent before analysis
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analyses (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  photo_id        TEXT REFERENCES photos(id) ON DELETE SET NULL,
  outfit_type     TEXT,
  style_direction TEXT,
  colors          TEXT NOT NULL DEFAULT '[]',         -- JSON
  occasion        TEXT,
  style_score     INTEGER,
  color_score     INTEGER,
  fit_score       INTEGER,
  trend_score     INTEGER,
  recommendations TEXT NOT NULL DEFAULT '{}',          -- JSON
  summary         TEXT,
  created_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS generated_images (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  analysis_id TEXT REFERENCES analyses(id) ON DELETE SET NULL,
  prompt      TEXT,
  style       TEXT,
  url         TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'look',           -- look | tryon
  meta        TEXT NOT NULL DEFAULT '{}',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_looks (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_id    TEXT REFERENCES generated_images(id) ON DELETE SET NULL,
  title       TEXT,
  folder      TEXT NOT NULL DEFAULT 'Default',
  tags        TEXT NOT NULL DEFAULT '[]',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL DEFAULT 'free',           -- free | monthly | yearly | lifetime
  status      TEXT NOT NULL DEFAULT 'active',         -- active | canceled | expired
  store       TEXT,                                    -- apple | google | stripe
  renews_at   TEXT,
  started_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sub_id      TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
  amount      INTEGER NOT NULL,                        -- in cents
  currency    TEXT NOT NULL DEFAULT 'EUR',
  status      TEXT NOT NULL DEFAULT 'succeeded',
  provider    TEXT,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,                           -- trend | recommendation | premium | update
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  read        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS referrals (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code         TEXT UNIQUE NOT NULL,
  invited_email TEXT,
  redeemed_by  TEXT REFERENCES users(id) ON DELETE SET NULL,
  reward_granted INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id          TEXT PRIMARY KEY,
  user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  category    TEXT NOT NULL DEFAULT 'general',        -- general | bug | feature | billing
  subject     TEXT NOT NULL,
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',           -- open | pending | closed
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  entity      TEXT,
  ip          TEXT,
  meta        TEXT NOT NULL DEFAULT '{}',
  created_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_photos_user ON photos(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_user ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_user ON generated_images(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_looks(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
`;
