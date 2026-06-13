/**
 * AURA AI – styling intelligence engine.
 *
 * This is a deterministic, dependency-free implementation that emulates the
 * real fashion-analysis / image-generation pipeline so the whole product runs
 * end-to-end without external GPU/model credentials. Swap `analyzeOutfit` and
 * `generateLooks` for real model calls (e.g. vision + diffusion endpoints) in
 * production; the response shapes are intentionally provider-agnostic.
 */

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

const RECOMMENDATION_BANK = {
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
} as const;

export type Recommendations = Record<keyof typeof RECOMMENDATION_BANK, string[]>;

export interface OutfitAnalysis {
  outfitType: string;
  styleDirection: StyleCategory;
  colors: string[];
  occasion: string;
  scores: {
    style: number;
    color: number;
    fit: number;
    trend: number;
    overall: number;
  };
  recommendations: Recommendations;
  summary: string;
  consistency: number;
  contrast: number;
}

/** Tiny, stable string hash so analyses are reproducible per photo. */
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

export function analyzeOutfit(input: {
  seed: string;
  preferredStyles?: string[];
}): OutfitAnalysis {
  const h = hash(input.seed);
  const style =
    (input.preferredStyles?.[0] as StyleCategory | undefined) &&
    STYLE_CATEGORIES.includes(input.preferredStyles![0] as StyleCategory)
      ? (input.preferredStyles![0] as StyleCategory)
      : pick(STYLE_CATEGORIES, h);

  const colors = PALETTES[style] ?? PALETTES.Minimalist;
  const styleScore = scoreFrom(h);
  const colorScore = scoreFrom(h >> 2);
  const fitScore = scoreFrom(h >> 4);
  const trendScore = scoreFrom(h >> 6);
  const overall = Math.round((styleScore + colorScore + fitScore + trendScore) / 4);

  const recommendations = Object.fromEntries(
    (Object.keys(RECOMMENDATION_BANK) as (keyof typeof RECOMMENDATION_BANK)[]).map((k, i) => {
      const bank = RECOMMENDATION_BANK[k];
      const start = (h >> (i % 8)) % bank.length;
      return [k, [bank[start], bank[(start + 1) % bank.length]]];
    }),
  ) as Recommendations;

  return {
    outfitType: pick(OUTFIT_TYPES, h >> 3),
    styleDirection: style,
    colors,
    occasion: pick(OCCASIONS, h >> 5),
    scores: { style: styleScore, color: colorScore, fit: fitScore, trend: trendScore, overall },
    recommendations,
    consistency: scoreFrom(h >> 7, 70, 99),
    contrast: scoreFrom(h >> 8, 55, 95),
    summary:
      `Dein Look folgt einer klaren ${style}-Linie mit ausgewogenen Proportionen. ` +
      `Die Farbharmonie wirkt ${colorScore > 85 ? "ausgezeichnet" : "stimmig"}; ` +
      `kleine Anpassungen an der Passform heben den Gesamteindruck weiter an.`,
  };
}

export interface GeneratedLook {
  id: string;
  style: string;
  prompt: string;
  url: string;
  palette: string[];
}

/**
 * Generates N alternative looks. URLs point to deterministic placeholder
 * imagery so the gallery renders without a diffusion backend. In production
 * this returns signed URLs from the image-generation service while preserving
 * identity/face of the source subject.
 */
export function generateLooks(input: {
  seed: string;
  count: number;
  baseStyle?: string;
}): GeneratedLook[] {
  const looks: GeneratedLook[] = [];
  for (let i = 0; i < input.count; i += 1) {
    const h = hash(`${input.seed}:${i}`);
    const style = input.baseStyle ?? pick(STYLE_CATEGORIES, h);
    const palette = PALETTES[style] ?? PALETTES.Minimalist;
    looks.push({
      id: `look_${h.toString(36)}`,
      style: String(style),
      prompt:
        `Editorial fashion photograph, same subject and identity, wearing a ${style} ` +
        `outfit, professional studio lighting, full body, high-end magazine quality`,
      url: `https://picsum.photos/seed/aura-${h}/720/1080`,
      palette,
    });
  }
  return looks;
}

export interface TryOnResult {
  id: string;
  url: string;
  items: string[];
  fitConfidence: number;
}

export function renderTryOn(input: { seed: string; items: string[] }): TryOnResult {
  const h = hash(`${input.seed}:${input.items.join(",")}`);
  return {
    id: `tryon_${h.toString(36)}`,
    url: `https://picsum.photos/seed/aura-tryon-${h}/720/1080`,
    items: input.items,
    fitConfidence: scoreFrom(h, 78, 98),
  };
}

/** Lightweight, deterministic photo quality estimate (0–100). */
export function estimateQuality(seed: string): number {
  return scoreFrom(hash(seed), 60, 99);
}
