export interface AuthUser {
  id: string;
  email: string | null;
  role: "user" | "admin";
  isGuest: boolean;
}

export interface AuthResult {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface Scores {
  style: number;
  color: number;
  fit: number;
  trend: number;
  overall?: number;
}

export interface Analysis {
  id: string;
  outfitType: string;
  styleDirection: string;
  colors: string[];
  occasion: string;
  scores: Scores;
  recommendations: Record<string, string[]>;
  summary: string;
  consistency?: number;
  contrast?: number;
  createdAt: string;
}

export interface Entitlement {
  premium: boolean;
  scansUsed: number;
  scansLimit: number;
  generationsUsed: number;
  generationsLimit: number;
  canScan: boolean;
  canGenerate: boolean;
}

export interface GeneratedLook {
  id: string;
  style: string;
  prompt: string;
  url: string;
  palette: string[];
  kind?: "look" | "tryon";
}

export interface TryOnResult {
  id: string;
  url: string;
  items: string[];
  fitConfidence: number;
}

export interface FeedItem {
  id: string;
  style: string;
  title: string;
  subtitle: string;
  image: string;
  likes: number;
}

export interface SavedLook {
  id: string;
  imageId: string | null;
  title: string;
  folder: string;
  tags: string[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface Profile {
  userId: string;
  email: string | null;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  bio: string | null;
  stylePreferences: string[];
  memberSince: string;
  emailVerified: boolean;
}

export interface Subscription {
  id: string;
  plan: "free" | "monthly" | "yearly" | "lifetime";
  status: string;
  renews_at: string | null;
}

export interface Plan {
  id: string;
  label: string;
  price: number;
  currency: string;
  features: string[];
}

export interface AppSettings {
  language: "de" | "en" | "fr" | "es";
  darkMode: boolean;
  pushEnabled: boolean;
  marketingConsent: boolean;
  trackingConsent: boolean;
  cameraQuality: "low" | "medium" | "high";
  storagePolicy: "minimal" | "standard" | "extended";
}
