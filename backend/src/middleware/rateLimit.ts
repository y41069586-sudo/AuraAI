import rateLimit from "express-rate-limit";

/** Global protection against spam / bot floods. */
export const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Zu viele Anfragen, bitte später erneut versuchen.", code: "RATE_LIMITED" },
});

/** Tighter limit for auth endpoints to slow brute-force attacks. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Zu viele Anmeldeversuche.", code: "RATE_LIMITED" },
});

/** Expensive AI endpoints (analysis / generation). */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "AI-Kontingent kurzfristig erschöpft.", code: "RATE_LIMITED" },
});
