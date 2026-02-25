import crypto from "node:crypto";
import { db } from "../db/client.js";
import { users, sessions } from "../db/schema.js";
import { eq, and, gt } from "drizzle-orm";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function upsertUser(profile: {
  googleId: string;
  email: string;
  name: string;
  picture: string | null;
}) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.googleId, profile.googleId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(users)
      .set({
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        lastLoginAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, existing[0].id));
    return existing[0];
  }

  const inserted = await db
    .insert(users)
    .values({
      googleId: profile.googleId,
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
      lastLoginAt: new Date()
    })
    .returning();

  return inserted[0];
}

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessions).values({ userId, token, expiresAt });

  return { token, expiresAt };
}

export async function validateSession(token: string) {
  const rows = await db
    .select({
      sessionId: sessions.id,
      userId: sessions.userId,
      expiresAt: sessions.expiresAt,
      userName: users.name,
      userEmail: users.email,
      userPicture: users.picture,
      userRole: users.role,
      userGoogleId: users.googleId
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.token, token),
        gt(sessions.expiresAt, new Date())
      )
    )
    .limit(1);

  if (rows.length === 0) return null;

  return {
    userId: rows[0].userId,
    name: rows[0].userName,
    email: rows[0].userEmail,
    picture: rows[0].userPicture,
    role: rows[0].userRole,
    googleId: rows[0].userGoogleId
  };
}

export async function destroySession(token: string) {
  await db.delete(sessions).where(eq(sessions.token, token));
}
