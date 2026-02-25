import { SyscallSchema } from "./schemas.js";
import { registry } from "./registry.js";
import { evaluateGovernance } from "../governance/evaluate.js";
import { db } from "../db/client.js";
import { auditLog } from "../db/schema.js";
import { log } from "../utils/log.js";

export async function executeSyscall(input: unknown) {
  const req = SyscallSchema.parse(input);

  const handler = registry[req.action];
  if (!handler) throw new Error(`Unknown action: ${req.action}`);

  // governance gate (deny-by-default)
  const verdict = await evaluateGovernance(req);
  if (!verdict.allow) {
    await db.insert(auditLog).values({
      actorId: req.context.actorId,
      workspaceId: req.context.workspaceId,
      role: req.context.role,
      action: req.action,
      argsJson: req.args,
      verdict: "DENY",
      reason: verdict.reason ?? "denied",
      evidenceJson: verdict.evidence ?? {}
    });
    throw new Error(`Governance denied: ${verdict.reason ?? "no reason"}`);
  }

  // execute + evidence
  const started = Date.now();
  const result = await handler(req.args, req.context);
  const durationMs = Date.now() - started;

  const evidence = { durationMs, handler: req.action, ts: new Date().toISOString() };

  await db.insert(auditLog).values({
    actorId: req.context.actorId,
    workspaceId: req.context.workspaceId,
    role: req.context.role,
    action: req.action,
    argsJson: req.args,
    verdict: "ALLOW",
    evidenceJson: evidence,
    resultJson: result
  });

  log.info({ action: req.action, durationMs }, "syscall executed");
  return { result, evidence };
}
