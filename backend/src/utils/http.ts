import type { Response } from "express";

export class HttpError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const fail = {
  badRequest: (msg = "Ungültige Anfrage", details?: unknown) =>
    new HttpError(400, "BAD_REQUEST", msg, details),
  unauthorized: (msg = "Nicht autorisiert") => new HttpError(401, "UNAUTHORIZED", msg),
  forbidden: (msg = "Zugriff verweigert") => new HttpError(403, "FORBIDDEN", msg),
  notFound: (msg = "Nicht gefunden") => new HttpError(404, "NOT_FOUND", msg),
  conflict: (msg = "Konflikt") => new HttpError(409, "CONFLICT", msg),
  tooMany: (msg = "Zu viele Anfragen") => new HttpError(429, "RATE_LIMITED", msg),
  payment: (msg = "Premium erforderlich") => new HttpError(402, "PAYMENT_REQUIRED", msg),
  server: (msg = "Interner Serverfehler") => new HttpError(500, "SERVER_ERROR", msg),
};

export function ok<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ data });
}
