import { Router } from "express";
import { getGoogleAuthUrl, exchangeCodeForTokens } from "../adapters/drive.oauth.js";
import { upsertSecret } from "../secrets/store.js";

export const oauthRouter = Router();

/**
 * Start OAuth flow:
 * GET /oauth/google/start?ownerType=user&ownerId=USER123
 */
oauthRouter.get("/google/start", async (req, res) => {
  const ownerType = String(req.query.ownerType || "user");
  const ownerId = String(req.query.ownerId || "me");

  const url = getGoogleAuthUrl({ ownerType, ownerId });
  res.redirect(url);
});

/**
 * OAuth callback:
 * Google redirects here with ?code=...
 */
oauthRouter.get("/google/callback", async (req, res) => {
  const code = String(req.query.code || "");
  const state = String(req.query.state || "");
  if (!code) return res.status(400).send("missing code");

  const tokens = await exchangeCodeForTokens(code, state);

  // store refresh token
  if (tokens.refresh_token) {
    const { ownerType, ownerId } = JSON.parse(Buffer.from(state, "base64url").toString("utf8"));
    await upsertSecret(ownerType, ownerId, "google_oauth_refresh_token", tokens.refresh_token);
  }

  res.send("Google Drive connected. You can close this window.");
});
