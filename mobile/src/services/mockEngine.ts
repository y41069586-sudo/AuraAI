import type { Analysis, GeneratedLook, Scores, TryOnResult } from "./types";
import { STYLE_CATEGORIES } from "@/data/constants";

const OCCASIONS = ["Alltag", "Büro", "Abendessen", "Event", "Wochenende", "Reise"];
const OUTFIT_TYPES = [
  "Tailored Two-Piece",
  "Smart Casual Layering",
  "Monochrome Minimal",
  "Relaxed Streetwear",
  "Elevated Basics",
];

const PALETTES: Record<string, string[]> = {
  "Old Money": ["#2B2B2B", "#6B5B3E", "#C8B89A", "#1F3A2E", "#F2EEE3"],
  "Quiet Luxury": ["#1A1A1A", "#8A7F73", "#D8D2C7", "#3C3A36", "#E9E4DB"],
  Streetwear: ["#0E0E0E", "#D4AF37", "#FF5C5C", "#2E2E2E", "#F8F8F8"],
  Minimalist: ["#0A0A0D", "#FFFFFF", "#AFAFB8", "#1A1A22", "#D4AF37"],
};

const RECOMMENDATION_BANK: Record<string, string[]> = {
  Hosen: ["Tapered Wool Trousers", "Pleated Linen Pants", "Cropped Tailored Pants"],
  Jeans: ["Raw Selvedge Denim", "Straight Leg Indigo", "Washed Black Slim"],
  Jacken: ["Unstructured Blazer", "Suede Overshirt", "Double-Breasted Coat"],
  Hemden: ["Oxford Button-Down", "Silk-Touch Camp Collar", "Poplin Dress Shirt"],
  "T-Shirts": ["Heavyweight Crew", "Pima Cotton Tee", "Boxy Knit Tee"],
  Sneaker: ["Minimal Leather Low-Top", "Retro Runner", "Suede Trainer"],
  Loafer: ["Penny Loafer", "Horsebit Loafer", "Suede Driver"],
  Boots: ["Chelsea Boot", "Chukka Boot", "Combat Boot"],
  Accessoires: ["Leather Belt", "Cashmere Scarf", "Structured Tote"],
  Uhren: ["Slim Dress Watch", "Vintage Diver", "Gold Bracelet Watch"],
  Brillen: ["Acetate Rectangular", "Round Metal", "Tortoise Frame"],
  Schmuck: ["Signet Ring", "Curb Chain", "Minimal Cuff"],
};

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(arr: readonly T[], seed: number): T {
  return arr[seed % arr.length];
}

function scoreFrom(seed: number, min = 62, max = 98): number {
  return min + (seed % (max - min + 1));
}

export function analyze(seed: string, preferredStyles?: string[]): Analysis {
  const h = hash(seed);
  const style =
    preferredStyles?.[0] && STYLE_CATEGORIES.includes(preferredStyles[0] as never)
      ? preferredStyles[0]
      : pick(STYLE_CATEGORIES, h);
  const colors = PALETTES[style] ?? PALETTES.Minimalist;
  const scores: Scores = {
    style: scoreFrom(h),
    color: scoreFrom(h >> 2),
    fit: scoreFrom(h >> 4),
    trend: scoreFrom(h >> 6),
  };
  scores.overall = Math.round((scores.style + scores.color + scores.fit + scores.trend) / 4);

  const recommendations: Record<string, string[]> = {};
  Object.keys(RECOMMENDATION_BANK).forEach((k, i) => {
    const bank = RECOMMENDATION_BANK[k];
    const start = (h >> (i % 8)) % bank.length;
    recommendations[k] = [bank[start], bank[(start + 1) % bank.length]];
  });

  return {
    id: `analysis_${h.toString(36)}`,
    outfitType: pick(OUTFIT_TYPES, h >> 3),
    styleDirection: String(style),
    colors,
    occasion: pick(OCCASIONS, h >> 5),
    scores,
    recommendations,
    consistency: scoreFrom(h >> 7, 70, 99),
    contrast: scoreFrom(h >> 8, 55, 95),
    summary:
      `Dein Look folgt einer klaren ${style}-Linie mit ausgewogenen Proportionen. ` +
      `Die Farbharmonie wirkt ${scores.color > 85 ? "ausgezeichnet" : "stimmig"}; ` +
      `kleine Anpassungen an der Passform heben den Gesamteindruck weiter an.`,
    createdAt: new Date().toISOString(),
  };
}

export function generate(seed: string, count: number, baseStyle?: string): GeneratedLook[] {
  const looks: GeneratedLook[] = [];
  for (let i = 0; i < count; i += 1) {
    const h = hash(`${seed}:${i}`);
    const style = baseStyle ?? pick(STYLE_CATEGORIES, h);
    looks.push({
      id: `look_${h.toString(36)}`,
      style: String(style),
      prompt: `Editorial fashion photograph, same identity, ${style} outfit, studio lighting`,
      url: `https://picsum.photos/seed/aura-${h}/720/1080`,
      palette: PALETTES[style] ?? PALETTES.Minimalist,
      kind: "look",
    });
  }
  return looks;
}

export function tryOn(seed: string, items: string[]): TryOnResult {
  const h = hash(`${seed}:${items.join(",")}`);
  return {
    id: `tryon_${h.toString(36)}`,
    url: `https://picsum.photos/seed/aura-tryon-${h}/720/1080`,
    items,
    fitConfidence: scoreFrom(h, 78, 98),
  };
}

export function quality(seed: string): number {
  return scoreFrom(hash(seed), 60, 99);
}
