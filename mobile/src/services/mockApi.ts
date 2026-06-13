import AsyncStorage from "@react-native-async-storage/async-storage";
import * as engine from "./mockEngine";
import type {
  Analysis,
  AppSettings,
  AuthResult,
  AuthUser,
  Entitlement,
  FeedItem,
  GeneratedLook,
  NotificationItem,
  Plan,
  Profile,
  SavedLook,
  Subscription,
  TryOnResult,
} from "./types";
import { STYLE_CATEGORIES } from "@/data/constants";

const STORE_KEY = "aura.mockStore";
const FREE_SCANS = 3;
const FREE_GENERATIONS = 3;

interface MockState {
  user: AuthUser | null;
  profile: Profile | null;
  settings: AppSettings;
  subscription: Subscription;
  analyses: Analysis[];
  generated: GeneratedLook[];
  saved: SavedLook[];
  notifications: NotificationItem[];
  referralCode: string;
}

function uid() {
  return Math.random().toString(36).slice(2, 12);
}

function defaultState(): MockState {
  return {
    user: null,
    profile: null,
    settings: {
      language: "de",
      darkMode: true,
      pushEnabled: true,
      marketingConsent: false,
      trackingConsent: false,
      cameraQuality: "high",
      storagePolicy: "standard",
    },
    subscription: { id: uid(), plan: "free", status: "active", renews_at: null },
    analyses: [],
    generated: [],
    saved: [],
    notifications: [],
    referralCode: uid().toUpperCase().slice(0, 8),
  };
}

let state: MockState = defaultState();
let loaded = false;

async function persist() {
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify(state));
}

async function load() {
  if (loaded) return;
  const raw = await AsyncStorage.getItem(STORE_KEY);
  if (raw) state = { ...defaultState(), ...JSON.parse(raw) };
  loaded = true;
}

function isPremium() {
  return state.subscription.plan !== "free" && state.subscription.status === "active";
}

function entitlement(): Entitlement {
  const premium = isPremium();
  const scansUsed = state.analyses.length;
  const generationsUsed = state.generated.filter((g) => g.kind !== "tryon").length;
  return {
    premium,
    scansUsed,
    scansLimit: premium ? Infinity : FREE_SCANS,
    generationsUsed,
    generationsLimit: premium ? Infinity : FREE_GENERATIONS,
    canScan: premium || scansUsed < FREE_SCANS,
    canGenerate: premium || generationsUsed < FREE_GENERATIONS,
  };
}

function seedNotifications() {
  if (state.notifications.length > 0) return;
  const ts = new Date().toISOString();
  const seeds = [
    { type: "trend", title: "Neue Trends entdeckt", body: "Quiet Luxury ist diese Woche im Aufwind." },
    { type: "recommendation", title: "Outfit-Empfehlung", body: "Wir haben 5 neue Looks für dich erstellt." },
    { type: "premium", title: "Premium-Vorteil", body: "Schalte unbegrenzte Try-Ons frei." },
    { type: "update", title: "Style Update", body: "Dein Style Score ist um 4 Punkte gestiegen." },
  ];
  state.notifications = seeds.map((s) => ({ id: uid(), read: false, createdAt: ts, ...s }));
}

function bootstrap(user: AuthUser, displayName: string) {
  state.user = user;
  state.profile = {
    userId: user.id,
    email: user.email,
    displayName,
    username: null,
    avatarUrl: null,
    bio: null,
    stylePreferences: [],
    memberSince: new Date().toISOString(),
    emailVerified: !user.isGuest,
  };
  seedNotifications();
}

async function delay<T>(value: T, ms = 450): Promise<T> {
  await new Promise((r) => setTimeout(r, ms));
  return value;
}

export const mockApi = {
  async hydrate() {
    await load();
    return state.user;
  },

  // ---- Auth ----
  async register(email: string, password: string, displayName?: string): Promise<AuthResult> {
    await load();
    state = defaultState();
    const user: AuthUser = { id: uid(), email, role: "user", isGuest: false };
    bootstrap(user, displayName ?? "AURA Member");
    await persist();
    return delay({ user, accessToken: `mock.${user.id}`, refreshToken: `mockr.${user.id}` });
  },
  async login(email: string, _password: string): Promise<AuthResult> {
    await load();
    if (!state.user || state.user.email !== email) {
      state = defaultState();
      const user: AuthUser = {
        id: uid(),
        email,
        role: email.startsWith("admin") ? "admin" : "user",
        isGuest: false,
      };
      bootstrap(user, email.split("@")[0]);
    }
    await persist();
    return delay({
      user: state.user!,
      accessToken: `mock.${state.user!.id}`,
      refreshToken: `mockr.${state.user!.id}`,
    });
  },
  async oauth(provider: "google" | "apple", email: string, name?: string): Promise<AuthResult> {
    return this.register(email, "oauth", name ?? `${provider} User`);
  },
  async guest(): Promise<AuthResult> {
    await load();
    state = defaultState();
    const user: AuthUser = { id: uid(), email: null, role: "user", isGuest: true };
    bootstrap(user, "Gast");
    await persist();
    return delay({ user, accessToken: `mock.${user.id}`, refreshToken: `mockr.${user.id}` });
  },
  async logout() {
    state = defaultState();
    await persist();
  },
  async deleteAccount() {
    await AsyncStorage.removeItem(STORE_KEY);
    state = defaultState();
  },

  // ---- Analysis ----
  async createAnalysis(input: { photoId?: string; preferredStyles?: string[] }) {
    await load();
    if (!entitlement().canScan) {
      throw new Error(`Kostenloses Scan-Limit (${FREE_SCANS}) erreicht. Upgrade auf Premium.`);
    }
    const analysis = engine.analyze(input.photoId ?? uid(), input.preferredStyles);
    state.analyses.unshift(analysis);
    await persist();
    return delay({ analysis, entitlement: entitlement() }, 1600);
  },
  async listAnalyses(): Promise<Analysis[]> {
    await load();
    return delay([...state.analyses]);
  },

  // ---- Generation ----
  async generate(input: { count: number; baseStyle?: string; analysisId?: string }) {
    await load();
    const ent = entitlement();
    if (!ent.canGenerate) throw new Error(`Generierungs-Limit erreicht. Upgrade auf Premium.`);
    const count = ent.premium
      ? input.count
      : Math.min(input.count, ent.generationsLimit - ent.generationsUsed);
    const looks = engine.generate(input.analysisId ?? uid(), count, input.baseStyle);
    state.generated.unshift(...looks);
    await persist();
    return delay({ looks, entitlement: entitlement() }, 2200);
  },
  async listGenerated(): Promise<GeneratedLook[]> {
    await load();
    return delay([...state.generated]);
  },

  // ---- Try-On ----
  async tryOn(input: { items: string[]; photoId?: string }): Promise<{ tryOn: TryOnResult }> {
    await load();
    if (!isPremium()) throw new Error("Virtuelle Anprobe ist ein Premium-Feature.");
    const result = engine.tryOn(input.photoId ?? uid(), input.items);
    state.generated.unshift({
      id: result.id,
      style: "Try-On",
      prompt: `Virtual try-on: ${input.items.join(", ")}`,
      url: result.url,
      palette: [],
      kind: "tryon",
    });
    await persist();
    return delay({ tryOn: result }, 2000);
  },

  // ---- Subscription ----
  async getPlans(): Promise<Plan[]> {
    return delay([
      { id: "free", label: "Free", price: 0, currency: "EUR", features: ["3 Scans", "3 Generierungen"] },
      {
        id: "monthly",
        label: "Monatlich",
        price: 1299,
        currency: "EUR",
        features: ["Unbegrenzte Scans", "HD Export", "Virtual Try-On", "Trend Reports", "Style Coach"],
      },
      { id: "yearly", label: "Jährlich", price: 8999, currency: "EUR", features: ["Alles aus Monatlich", "2 Monate gratis"] },
      { id: "lifetime", label: "Lifetime", price: 19999, currency: "EUR", features: ["Einmalzahlung", "Lebenslang"] },
    ]);
  },
  async getSubscription() {
    await load();
    return delay({ subscription: state.subscription, entitlement: entitlement() });
  },
  async subscribe(plan: "monthly" | "yearly" | "lifetime") {
    await load();
    const renews =
      plan === "lifetime"
        ? null
        : new Date(Date.now() + (plan === "yearly" ? 365 : 30) * 86400000).toISOString();
    state.subscription = { id: uid(), plan, status: "active", renews_at: renews };
    await persist();
    return delay({ subscription: state.subscription, entitlement: entitlement() }, 1200);
  },
  async cancel() {
    await load();
    state.subscription = { ...state.subscription, status: "canceled" };
    await persist();
    return delay({ subscription: state.subscription });
  },
  async restore() {
    await load();
    return delay({ subscription: state.subscription, restored: true });
  },

  // ---- Notifications ----
  async listNotifications() {
    await load();
    seedNotifications();
    await persist();
    return delay({
      notifications: [...state.notifications],
      unread: state.notifications.filter((n) => !n.read).length,
    });
  },
  async markRead(id: string) {
    await load();
    state.notifications = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    await persist();
  },
  async markAllRead() {
    await load();
    state.notifications = state.notifications.map((n) => ({ ...n, read: true }));
    await persist();
  },

  // ---- Profile / Settings ----
  async getProfile() {
    await load();
    return delay({ profile: state.profile!, subscription: state.subscription });
  },
  async updateProfile(patch: Partial<Profile>) {
    await load();
    state.profile = { ...state.profile!, ...patch };
    await persist();
    return delay({ updated: true });
  },
  async getSettings(): Promise<AppSettings> {
    await load();
    return delay(state.settings);
  },
  async updateSettings(patch: Partial<AppSettings>) {
    await load();
    state.settings = { ...state.settings, ...patch };
    await persist();
    return delay(state.settings);
  },
  async dataExport() {
    await load();
    return delay({
      export: {
        user: state.user,
        profile: state.profile,
        settings: state.settings,
        subscription: state.subscription,
        analyses: state.analyses,
        generated: state.generated,
        saved: state.saved,
        notifications: state.notifications,
      },
      generatedAt: new Date().toISOString(),
    });
  },

  // ---- Content ----
  async getFeed(): Promise<FeedItem[]> {
    return delay(
      STYLE_CATEGORIES.map((style, i) => ({
        id: `feed_${i}`,
        style,
        title: `${style} Inspiration`,
        subtitle: i % 2 === 0 ? "Tägliche Trends" : "Beliebte Styles",
        image: `https://picsum.photos/seed/aura-feed-${i}/640/800`,
        likes: 120 + ((i * 37) % 900),
      })),
    );
  },
  async listSaved(opts: { folder?: string; q?: string } = {}) {
    await load();
    let looks = [...state.saved];
    if (opts.folder) looks = looks.filter((l) => l.folder === opts.folder);
    if (opts.q) {
      const q = opts.q.toLowerCase();
      looks = looks.filter(
        (l) => l.title.toLowerCase().includes(q) || l.tags.join(" ").toLowerCase().includes(q),
      );
    }
    return delay({ looks, folders: [...new Set(state.saved.map((l) => l.folder))] });
  },
  async saveLook(payload: { imageId?: string; title?: string; folder?: string; tags?: string[] }) {
    await load();
    const look: SavedLook = {
      id: uid(),
      imageId: payload.imageId ?? null,
      title: payload.title ?? "Gespeicherter Look",
      folder: payload.folder ?? "Default",
      tags: payload.tags ?? [],
      createdAt: new Date().toISOString(),
    };
    state.saved.unshift(look);
    await persist();
    return delay({ id: look.id });
  },
  async deleteSaved(id: string) {
    await load();
    state.saved = state.saved.filter((l) => l.id !== id);
    await persist();
    return delay({ deleted: true });
  },
  async getReferral() {
    await load();
    return delay({ code: state.referralCode, redeemed: 0 });
  },

  // ---- Support ----
  async getFaq() {
    return delay([
      {
        q: "Wie analysiert AURA AI meinen Stil?",
        a: "Eine Vision-Pipeline bewertet Outfit, Farben, Passform und Trend-Fit – nur mit deiner Einwilligung.",
      },
      {
        q: "Bleibt meine Identität bei generierten Looks erhalten?",
        a: "Ja. Gesicht und Identität bleiben erhalten, nur Kleidung und Styling werden getauscht.",
      },
      { q: "Wie kündige ich Premium?", a: "Einstellungen → Abonnement oder im App Store / Play Store." },
      { q: "Wie lösche ich mein Konto?", a: "Einstellungen → Datenschutz → Kontolöschung." },
    ]);
  },
  async createTicket(payload: { category: string; subject: string; message: string }) {
    return delay({ id: uid(), status: "open", ...payload });
  },
  async listTickets() {
    return delay({ tickets: [] as unknown[] });
  },

  // ---- Admin (demo aggregates) ----
  async adminOverview() {
    await load();
    return delay({
      metrics: {
        users: 1284,
        activeSubscriptions: 412,
        analyses: 9321 + state.analyses.length,
        generatedImages: 41882 + state.generated.length,
        openTickets: 7,
        revenueCents: 5384200,
      },
    });
  },
};

export type MockApi = typeof mockApi;
