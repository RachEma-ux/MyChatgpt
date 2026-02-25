import { google } from "googleapis";

const SCOPES = [
  "openid",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/drive.file"
];

export function getAuthClient() {
  const id = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const secret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const redirect = process.env.GOOGLE_OAUTH_REDIRECT_URI;
  if (!id || !secret || !redirect) return null;
  return new google.auth.OAuth2(id, secret, redirect);
}

export function getLoginUrl() {
  const client = getAuthClient();
  if (!client) return null;
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state: "login"
  });
}

export async function exchangeCode(code: string) {
  const client = getAuthClient();
  if (!client) throw new Error("Google OAuth not configured");
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);
  return { client, tokens };
}

export async function getUserInfo(client: any) {
  const oauth2 = google.oauth2({ version: "v2", auth: client });
  const { data } = await oauth2.userinfo.get();
  return {
    googleId: data.id!,
    email: data.email!,
    name: data.name || data.email!,
    picture: data.picture || null
  };
}
