import jwt, { type SignOptions } from "jsonwebtoken";
import { config } from "../config.js";
import type { AuthUser } from "../types.js";

interface TokenPayload {
  sub: string;
  email: string | null;
  role: AuthUser["role"];
  isGuest: boolean;
}

export function signAccessToken(user: AuthUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    isGuest: user.isGuest,
  };
  return jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessTtl,
  } as SignOptions);
}

export function signRefreshToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshTtl,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AuthUser {
  const decoded = jwt.verify(token, config.jwt.accessSecret) as TokenPayload;
  return {
    id: decoded.sub,
    email: decoded.email,
    role: decoded.role,
    isGuest: decoded.isGuest,
  };
}

export function verifyRefreshToken(token: string): { id: string } {
  const decoded = jwt.verify(token, config.jwt.refreshSecret) as { sub: string };
  return { id: decoded.sub };
}
