/**
 * AURA AI design system tokens.
 *
 * Dark-mode-first, glassmorphic, luxury aesthetic
 * (Apple × Prada × Pinterest × Vogue).
 */

export const palette = {
  background: "#0A0A0D",
  surface: "#121218",
  card: "#1A1A22",
  border: "rgba(255,255,255,0.08)",
  borderStrong: "rgba(255,255,255,0.16)",
  textPrimary: "#FFFFFF",
  textSecondary: "#AFAFB8",
  textTertiary: "#6E6E78",
  gold: "#D4AF37",
  goldSoft: "rgba(212,175,55,0.16)",
  white: "#F8F8F8",
  success: "#00D26A",
  warning: "#FFB547",
  error: "#FF5C5C",
  overlay: "rgba(10,10,13,0.72)",
  glass: "rgba(255,255,255,0.06)",
} as const;

export const gradients = {
  gold: ["#F4D78A", "#D4AF37", "#A8842A"] as const,
  goldFade: ["rgba(212,175,55,0.25)", "rgba(212,175,55,0.0)"] as const,
  dark: ["#16161D", "#0A0A0D"] as const,
  hero: ["rgba(212,175,55,0.22)", "rgba(26,26,34,0.0)"] as const,
  card: ["rgba(255,255,255,0.08)", "rgba(255,255,255,0.02)"] as const,
  premium: ["#2A2335", "#1A1A22"] as const,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 40, fontWeight: "800" as const, letterSpacing: -1, lineHeight: 46 },
  title: { fontSize: 28, fontWeight: "700" as const, letterSpacing: -0.5, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: "700" as const, letterSpacing: -0.3, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: "600" as const, letterSpacing: -0.2, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: "400" as const, lineHeight: 22 },
  bodyStrong: { fontSize: 15, fontWeight: "600" as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: "500" as const, lineHeight: 18 },
  micro: { fontSize: 11, fontWeight: "600" as const, letterSpacing: 0.6, lineHeight: 14 },
  overline: { fontSize: 11, fontWeight: "700" as const, letterSpacing: 2, lineHeight: 14 },
} as const;

export const shadow = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  gold: {
    shadowColor: palette.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  floating: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.45,
    shadowRadius: 32,
    elevation: 14,
  },
} as const;

export const theme = {
  palette,
  gradients,
  spacing,
  radius,
  typography,
  shadow,
} as const;

export type Theme = typeof theme;
