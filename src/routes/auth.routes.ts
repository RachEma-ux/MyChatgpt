import { Router, Request, Response } from "express";
import { getLoginUrl, exchangeCode, getUserInfo } from "../auth/google.js";
import { upsertUser, createSession, destroySession } from "../auth/session.js";
import { requireAuth } from "../auth/middleware.js";

export const authRouter = Router();

/** Redirect to Google consent screen */
authRouter.get("/google/login", (_req: Request, res: Response) => {
  const url = getLoginUrl();
  if (!url) return res.status(503).json({ error: "Google OAuth not configured" });
  res.redirect(url);
});

/** Google OAuth callback */
authRouter.get("/google/callback", async (req: Request, res: Response) => {
  try {
    const code = req.query.code as string | undefined;
    if (!code) return res.status(400).send("Missing authorization code");

    const { client } = await exchangeCode(code);
    const profile = await getUserInfo(client);
    const user = await upsertUser(profile);
    const session = await createSession(user.id);

    res.setHeader(
      "Set-Cookie",
      `session=${session.token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}`
    );
    res.redirect("/dashboard.html");
  } catch (err: any) {
    console.error("OAuth callback error:", err);
    res.status(500).send("Authentication failed");
  }
});

/** Return current user info */
authRouter.get("/me", requireAuth, (req: Request, res: Response) => {
  res.json({ user: req.user });
});

/** Logout — destroy session and clear cookie */
authRouter.post("/logout", async (req: Request, res: Response) => {
  const cookie = req.headers.cookie
    ?.split(";")
    .map(c => c.trim())
    .find(c => c.startsWith("session="));
  if (cookie) {
    const token = cookie.split("=")[1];
    await destroySession(token);
  }
  res.setHeader("Set-Cookie", "session=; Path=/; HttpOnly; Max-Age=0");
  res.json({ ok: true });
});
