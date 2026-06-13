import { Ionicons } from "@expo/vector-icons";

export const STYLE_CATEGORIES = [
  "Old Money",
  "Quiet Luxury",
  "Streetwear",
  "Scandinavian",
  "Minimalist",
  "Business",
  "Athletic",
  "Casual",
  "Smart Casual",
  "Luxury",
  "Date Night",
  "Summer",
  "Winter",
] as const;

export type StyleCategory = (typeof STYLE_CATEGORIES)[number];

export const RECOMMENDATION_CATEGORIES = [
  "Hosen",
  "Jeans",
  "Jacken",
  "Hemden",
  "T-Shirts",
  "Sneaker",
  "Loafer",
  "Boots",
  "Accessoires",
  "Uhren",
  "Brillen",
  "Schmuck",
] as const;

export const TRYON_SLOTS: {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: "Hose", label: "Hose", icon: "man-outline" },
  { key: "Jacke", label: "Jacke", icon: "shirt-outline" },
  { key: "Schuhe", label: "Schuhe", icon: "footsteps-outline" },
  { key: "Accessoires", label: "Accessoires", icon: "watch-outline" },
];

export const LANGUAGES = [
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "es", label: "Español", flag: "🇪🇸" },
] as const;

export const ONBOARDING_SLIDES: {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    title: "Willkommen bei AURA AI",
    description: "Dein persönlicher Premium AI Stylist – Mode neu gedacht.",
    icon: "sparkles-outline",
  },
  {
    title: "Die AI analysiert deinen Stil",
    description: "Outfit, Farben, Passform, Proportionen und aktuelle Trends in Sekunden.",
    icon: "scan-outline",
  },
  {
    title: "Bessere Outfit-Ideen",
    description: "Personalisierte Empfehlungen, abgestimmt auf deinen Look und Anlass.",
    icon: "shirt-outline",
  },
  {
    title: "Virtuelle Anprobe",
    description: "Probiere neue Looks an deinem eigenen Foto – fotorealistisch.",
    icon: "color-wand-outline",
  },
  {
    title: "Premium Features",
    description: "Unbegrenzte Scans, HD-Export, Try-On und dein persönlicher Style Coach.",
    icon: "diamond-outline",
  },
  {
    title: "Dein Datenschutz zuerst",
    description: "Wir analysieren Bilder nur mit deiner Einwilligung. DSGVO-konform.",
    icon: "shield-checkmark-outline",
  },
];

export const PERMISSIONS = [
  {
    key: "camera",
    title: "Kamera",
    description: "Für Live-Scans und das Aufnehmen deiner Outfits.",
    icon: "camera-outline" as const,
    required: true,
  },
  {
    key: "photos",
    title: "Fotos",
    description: "Um bestehende Bilder aus deiner Galerie hochzuladen.",
    icon: "images-outline" as const,
    required: true,
  },
  {
    key: "notifications",
    title: "Benachrichtigungen",
    description: "Für Trend-Updates und neue Outfit-Empfehlungen.",
    icon: "notifications-outline" as const,
    required: false,
  },
  {
    key: "tracking",
    title: "Tracking (optional)",
    description: "Hilft uns, Empfehlungen weiter zu verbessern. Jederzeit widerrufbar.",
    icon: "analytics-outline" as const,
    required: false,
  },
];
