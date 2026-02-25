import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

export function getGoogleOAuthClient() {
  const id = process.env.GOOGLE_OAUTH_CLIENT_ID!;
  const secret = process.env.GOOGLE_OAUTH_CLIENT_SECRET!;
  const redirect = process.env.GOOGLE_OAUTH_REDIRECT_URI!;
  if (!id || !secret || !redirect) throw new Error("Google OAuth env missing");
  return new google.auth.OAuth2(id, secret, redirect);
}

export function getGoogleAuthUrl(payload: any) {
  const client = getGoogleOAuthClient();
  const state = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state
  });
}

export async function exchangeCodeForTokens(code: string, state: string) {
  const client = getGoogleOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}
