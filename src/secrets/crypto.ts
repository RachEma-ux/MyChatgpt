import crypto from "node:crypto";

function key() {
  const b64 = process.env.SECRETS_MASTER_KEY_BASE64;
  if (!b64) throw new Error("SECRETS_MASTER_KEY_BASE64 missing");
  const buf = Buffer.from(b64, "base64");
  if (buf.length < 32) throw new Error("SECRETS_MASTER_KEY_BASE64 must be >= 32 bytes");
  return buf.subarray(0, 32);
}

export function encrypt(plaintext: string) {
  const iv = crypto.randomBytes(12);
  const k = key();
  const cipher = crypto.createCipheriv("aes-256-gcm", k, iv);
  const enc = Buffer.concat([cipher.update(Buffer.from(plaintext, "utf8")), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: enc.toString("base64")
  };
}

export function decrypt(payload: any) {
  const iv = Buffer.from(payload.iv, "base64");
  const tag = Buffer.from(payload.tag, "base64");
  const data = Buffer.from(payload.data, "base64");
  const k = key();

  const decipher = crypto.createDecipheriv("aes-256-gcm", k, iv);
  decipher.setAuthTag(tag);
  const out = Buffer.concat([decipher.update(data), decipher.final()]);
  return out.toString("utf8");
}
