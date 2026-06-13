# AURA AI — Premium AI Fashion Stylist

> Apple × Prada × Pinterest × Vogue — a luxury, dark-mode-first mobile styling product.

AURA AI analyses a full-body photo and returns a **Style / Color / Fit / Trend** score,
personalised recommendations, AI-generated alternative looks, and a virtual try-on — all
wrapped in a glassmorphic, gold-accented luxury interface.

This repository is a monorepo with two production-oriented packages:

| Package | Stack | Purpose |
| --- | --- | --- |
| [`mobile/`](./mobile) | Expo SDK 56 · React Native 0.86 · TypeScript | The iOS/Android app — all 20 screens, design system, navigation |
| [`backend/`](./backend) | Node · Express · TypeScript · SQLite | REST API, auth, AI engine, data model, security |

---

## ✨ Highlights

- **Complete design system** — tokens for the exact brand palette (`#0A0A0D`, `#D4AF37`, …),
  typography, spacing, radii, soft shadows, and reusable glassmorphic components
  (`GlassCard`, `Button`, `ScoreRing`, `Skeleton`, `Badge`, …).
- **All 20 screens** from the brief: Splash, Onboarding, Permissions, Auth, Home, Camera,
  Upload, Analysis, Results, Generated Looks, Virtual Try-On, Saved Looks, Style Feed,
  Notifications, Subscription, Profile, Settings, Support, Legal, Admin.
- **Every flow has full states** — loading (shimmer skeletons), empty, error (with retry),
  and success states throughout.
- **Runs offline out of the box** — the app ships with a self-contained, AsyncStorage-backed
  mock that mirrors the backend's response envelope, so it works without a server. Flip one
  flag to point it at the real API.
- **Real backend** — JWT auth (access/refresh), bcrypt, rate limiting, Helmet, audit logging,
  consent-gated uploads, freemium entitlements, and a deterministic AI engine.
- **Compliance-aware** — DSGVO (consent, data export, right-to-erasure), App Store / Play Store
  considerations (subscription restore, AI disclosure, account deletion).

---

## 🚀 Quick start

### Backend

```bash
cd backend
npm install
cp .env.example .env          # optional – sensible dev defaults are built in
npm run seed                  # creates admin@aura.ai / AuraAdmin123! and demo@aura.ai / AuraDemo123!
npm run dev                   # http://localhost:4000
```

Smoke test:

```bash
curl http://localhost:4000/health
```

Run tests:

```bash
npm test
```

### Mobile

```bash
cd mobile
npm install
npm start                     # press i / a / w for iOS, Android, web
```

The app defaults to the **offline mock** (`expo.extra.useMock = true` in `app.json`). To use the
real backend, set `useMock` to `false` and `apiBaseUrl` to your server URL.

---

## 🧠 Architecture

### Mobile (`mobile/src`)

```
theme/          Design tokens (palette, typography, spacing, radius, shadow, gradients)
components/     Reusable UI: GlassCard, Button, ScoreRing, Skeleton, Badge, ListItem, …
screens/        All 20 screens
navigation/     Root stack (onboarding → auth → app), glassmorphic bottom tab bar
context/        AuthContext, SubscriptionContext (entitlements)
services/       api facade · httpClient (JWT + refresh) · mockApi · mockEngine · types
hooks/          useAsync (loading/error/empty/reload)
data/           Style categories, onboarding slides, permissions, languages
```

Navigation gating: a branded animated **Splash** plays on cold start, then the root navigator
routes to **Onboarding → Permissions → Auth** for new users, or straight to the **Main** tab
shell (Home · Style Feed · Saved Looks · Profile) for returning, authenticated users. Feature
screens (Camera, Analysis, Results, Try-On, Subscription, Admin, …) are pushed on top.

### Backend (`backend/src`)

```
app.ts          Express wiring (helmet, cors, rate limit, routers, error handler)
config.ts       Env-driven config with safe dev defaults
db/             SQLite schema (13 tables) + connection + seed
middleware/     auth (JWT), rateLimit, error handling
services/       aiEngine (deterministic vision/generation stand-in), tokens, repos, audit
routes/         auth · upload · analysis · generation · tryon · subscription
                notifications · profile · content · support · legal · admin
```

API base path: `/api/v1`. Responses use a consistent `{ data }` / `{ error, code }` envelope.

#### Data model (SQLite)

`users · profiles · settings · photos · analyses · generated_images · saved_looks ·
subscriptions · payments · notifications · referrals · support_tickets · audit_logs`

#### Key API groups

| Group | Routes |
| --- | --- |
| Auth | register, login, oauth/:provider, guest, refresh, forgot-password, verify-email, me, logout, delete account |
| Upload | multipart upload (consent-gated), list, delete |
| Analysis | create (entitlement-checked), list, get |
| Generation | create 5/10/20 looks, list |
| Try-On | render (premium) |
| Subscription | plans, me, subscribe, cancel, restore |
| Notifications | list, mark read, read-all |
| Profile | get/patch, settings get/patch, data-export (DSGVO) |
| Content | feed, saved looks CRUD, referral |
| Support | faq, tickets |
| Admin | overview metrics, users, tickets, broadcast, audit |

---

## 🔒 Security & privacy

- **Auth**: JWT access + refresh tokens, bcrypt (cost 12), guest mode, optional 2FA flag.
- **Transport/headers**: Helmet, CORS allow-list, HTTPS assumed at the edge.
- **Abuse protection**: global + auth + AI-specific rate limiters.
- **Auditing**: every sensitive action is written to `audit_logs`.
- **Uploads**: type/size validated, stored outside the code path, served read-only.

### DSGVO / GDPR

- Explicit **consent is required before any image analysis** (enforced on upload + analysis).
- **Data access & export** (Art. 15/20) via `/profile/data-export`.
- **Right to erasure** (Art. 17) via account deletion (cascades all related rows).
- Configurable **retention** (photos auto-expire after 30 days by policy).
- Marketing & tracking consent are **off by default** and toggle-able in Settings.

### App Store / Play Store

- Subscription **restore** flow, **account deletion** flow, and an in-app **AI disclosure** are
  all present. Privacy strings are declared in `app.json` (`infoPlist` / Android permissions).

> Note: the AI engine is a deterministic, dependency-free stand-in so the product runs
> end-to-end without GPU/model credentials. The request/response shapes are provider-agnostic —
> swap `analyzeOutfit` / `generateLooks` / `renderTryOn` for real vision + diffusion calls in
> production without touching the app.

---

## ✅ Verification

- `backend`: `npm test` (AI engine unit tests) and a curl smoke-test of the live API.
- `mobile`: `npm run typecheck` passes and the project bundles cleanly
  (`expo export`, ~1,195 modules).
