import fs from "node:fs/promises";
import path from "node:path";

const baseDir = path.resolve(process.env.ARTIFACTS_DIR || "./artifacts");

function safeJoin(rel: string) {
  const full = path.resolve(baseDir, rel);
  if (!full.startsWith(baseDir)) throw new Error("Path traversal blocked");
  return full;
}

export async function fsWrite(args: { path: string; content: string }) {
  const full = safeJoin(args.path);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, args.content, "utf8");
  return { ok: true, path: full };
}

export async function fsRead(args: { path: string }) {
  const full = safeJoin(args.path);
  const content = await fs.readFile(full, "utf8");
  return { ok: true, path: full, content };
}
