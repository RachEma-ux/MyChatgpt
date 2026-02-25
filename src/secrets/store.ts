import { db } from "../db/client.js";
import { secrets } from "../db/schema.js";
import { and, eq } from "drizzle-orm";
import { encrypt, decrypt } from "./crypto.js";

export async function upsertSecret(ownerType: string, ownerId: string, key: string, value: string) {
  const cipher = encrypt(value);
  await db
    .insert(secrets)
    .values({ ownerType, ownerId, key, cipherJson: cipher })
    .onConflictDoUpdate({
      target: [secrets.ownerType, secrets.ownerId, secrets.key],
      set: { cipherJson: cipher, updatedAt: new Date() }
    });
}

export async function getSecret(ownerType: string, ownerId: string, key: string) {
  const row = await db
    .select()
    .from(secrets)
    .where(and(eq(secrets.ownerType, ownerType), eq(secrets.ownerId, ownerId), eq(secrets.key, key)))
    .limit(1);

  if (!row[0]) return null;
  return decrypt(row[0].cipherJson as any);
}
