import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { isProd } from "../config.js";
import { HttpError } from "../utils/http.js";

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Route nicht gefunden", code: "NOT_FOUND" });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validierung fehlgeschlagen",
      code: "VALIDATION_ERROR",
      details: err.flatten(),
    });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
      details: err.details,
    });
  }
  if (!isProd) {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  return res.status(500).json({ error: "Interner Serverfehler", code: "SERVER_ERROR" });
}
