# AGENTS.md

## Cursor Cloud specific instructions

This is an npm-workspaces monorepo with two packages:

- `backend/` — Node + Express + TypeScript + SQLite (`better-sqlite3`) REST API. API base path `/api/v1`, default port `4000`.
- `mobile/` — Expo SDK 56 / React Native app (TypeScript). Runs on web via Metro for in-VM testing.

Dependencies are installed at the repo root with `npm install` (workspaces). The update script already runs this on startup.

### Backend

- First-time DB setup: `cd backend && cp .env.example .env && npm run seed`. The `.env` file and the SQLite DB live under `backend/data/` and are git-ignored, so they are NOT recreated by `npm install`. Re-run the copy+seed if `backend/data/aura.db` is missing.
- Run dev server: `npm --workspace backend run dev` (tsx watch, http://localhost:4000). Health check: `curl http://localhost:4000/health`.
- Tests: `npm --workspace backend run test` (node:test). Typecheck: `npm --workspace backend run typecheck`.
- Seeded accounts: `admin@aura.ai / AuraAdmin123!` and `demo@aura.ai / AuraDemo123!`.
- `npm run seed` is idempotent and only creates users if missing — it does NOT reset per-user freemium usage (scans/generations). To fully reset quota state, delete `backend/data/aura.db*` and re-seed.
- Gotcha: do not delete/recreate `backend/data/aura.db` while a `tsx watch` server is running — the live process keeps a handle to the old DB inode and won't see the fresh data. Stop the server first, reset the DB, then start it.

### Mobile (web)

- Run on web in the VM: `npm --workspace mobile run web` (Expo/Metro, http://localhost:8081).
- The app defaults to an **offline mock** (`expo.extra.useMock = true` in `mobile/app.json`); it does NOT call the backend. Mock auth/entitlement state is persisted in the browser's `localStorage`. To reset (e.g. after exhausting the free-tier generation/scan limit during testing), run `localStorage.clear(); location.reload()` in the browser console.
- Free-tier behavior is intentional: generating "5/10/20" looks returns only 3 in the free tier with an "Im Free-Tier wurden 3 Looks erstellt" notice — this is expected, not an error.
- Typecheck: `npm --workspace mobile run typecheck`. There is no ESLint/Prettier config in this repo; `tsc --noEmit` is the static check.
- Dev-mode caveat when testing on web: shortly after navigations/generation the Expo dev server may reload the page (briefly showing the white Metro loading cube). This is a dev-server reload artifact, not an app crash (no JS errors in the Metro log). Capture screenshots of the result promptly.
- Camera/Upload screens open native camera/file dialogs that crash the headless in-VM browser; for demos use the style-chip → "Looks generieren" flow instead (it does not need camera/file access).
