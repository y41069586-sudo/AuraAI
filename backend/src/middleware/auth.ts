import type { NextFunction, Response } from "express";
import { verifyAccessToken } from "../services/tokens.js";
import type { AuthedRequest } from "../types.js";
import { fail } from "../utils/http.js";

export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(fail.unauthorized("Authentifizierung erforderlich"));
  }
  try {
    req.user = verifyAccessToken(header.slice(7));
    return next();
  } catch {
    return next(fail.unauthorized("Token ungültig oder abgelaufen"));
  }
}

export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      req.user = verifyAccessToken(header.slice(7));
    } catch {
      /* ignore – treat as anonymous */
    }
  }
  return next();
}

export function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction) {
  if (!req.user) return next(fail.unauthorized());
  if (req.user.role !== "admin") return next(fail.forbidden("Admin-Rechte erforderlich"));
  return next();
}
