import type { Request, Response, NextFunction } from "express";
import { validateSession } from "./session.js";

export interface AuthUser {
  userId: number;
  name: string;
  email: string;
  picture: string | null;
  role: string;
  googleId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function extractToken(req: Request): string | null {
  // Cookie
  const cookie = req.headers.cookie
    ?.split(";")
    .map(c => c.trim())
    .find(c => c.startsWith("session="));
  if (cookie) return cookie.split("=")[1];

  // Bearer
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) return auth.slice(7);

  return null;
}

/** Attach user to req if valid session exists (non-blocking) */
export async function attachUser(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (token) {
    const user = await validateSession(token);
    if (user) req.user = user;
  }
  next();
}

/** Block request if no authenticated user */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}
