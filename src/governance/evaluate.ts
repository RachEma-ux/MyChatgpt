import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import type { SyscallRequest } from "../syscall/types.js";

type Verdict = { allow: boolean; reason?: string; evidence?: any };

function loadPolicy() {
  const p = path.resolve("src/governance/policies.yaml");
  const raw = fs.readFileSync(p, "utf8");
  const doc = YAML.parse(raw);

  // env interpolation for ${VAR}
  const json = JSON.stringify(doc).replace(/\$\{([A-Z0-9_]+)\}/g, (_, k) => process.env[k] ?? "");
  return JSON.parse(json);
}

function matches(pattern: string, action: string) {
  if (pattern === action) return true;
  if (pattern.endsWith(".*")) return action.startsWith(pattern.slice(0, -2) + ".");
  return false;
}

export async function evaluateGovernance(req: SyscallRequest): Promise<Verdict> {
  const policy = loadPolicy();
  const role = req.context.role;

  const allowed: string[] = policy?.roles?.[role]?.allow ?? [];
  const ok = allowed.some(p => matches(p, req.action));

  if (!ok) return { allow: false, reason: `role ${role} not permitted for ${req.action}` };

  // Example: enforce Drive allowed folder if set
  if (req.action.startsWith("drive.") && policy?.constraints?.drive?.allowedFolderId) {
    const allowedFolderId = String(policy.constraints.drive.allowedFolderId || "");
    const folderId = String((req.args as any).folderId || "");
    if (allowedFolderId && folderId && folderId !== allowedFolderId) {
      return { allow: false, reason: "drive folder not allowed by policy" };
    }
  }

  return { allow: true };
}
