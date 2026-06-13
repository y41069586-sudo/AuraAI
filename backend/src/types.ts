import type { Request } from "express";

export type Role = "user" | "admin";

export interface AuthUser {
  id: string;
  email: string | null;
  role: Role;
  isGuest: boolean;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export interface ApiError {
  error: string;
  code: string;
  details?: unknown;
}
