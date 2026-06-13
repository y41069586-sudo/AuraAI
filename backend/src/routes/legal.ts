import { Router } from "express";
import { ok } from "../utils/http.js";

export const legalRouter = Router();

/** Static legal/compliance content surfaced in the app's Legal & Settings screens. */
legalRouter.get("/", (_req, res) =>
  ok(res, {
    documents: [
      { id: "imprint", title: "Impressum", updatedAt: "2026-01-01" },
      { id: "terms", title: "AGB", updatedAt: "2026-01-01" },
      { id: "privacy", title: "Datenschutzrichtlinie", updatedAt: "2026-01-01" },
      { id: "cookies", title: "Cookie-Richtlinie", updatedAt: "2026-01-01" },
      { id: "licenses", title: "Open-Source-Lizenzen", updatedAt: "2026-01-01" },
      { id: "ai-disclosure", title: "AI-Transparenzhinweis", updatedAt: "2026-01-01" },
    ],
    aiDisclosure:
      "AURA AI verwendet generative KI für Analyse und Bildgenerierung. Generierte Bilder sind " +
      "computererzeugt und können von der Realität abweichen. Es findet keine Beratung durch " +
      "menschliche Stylist:innen statt.",
    dataRetention:
      "Fotos werden standardmäßig 30 Tage gespeichert und danach automatisch gelöscht. Analysen " +
      "und gespeicherte Looks bleiben erhalten, bis du sie oder dein Konto löschst.",
  }),
);
