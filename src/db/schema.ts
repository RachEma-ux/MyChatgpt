import { pgTable, bigserial, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const auditLog = pgTable("audit_log", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  actorId: text("actor_id").notNull(),
  workspaceId: text("workspace_id").notNull(),
  role: text("role").notNull(),
  action: text("action").notNull(),
  argsJson: jsonb("args_json").notNull(),
  verdict: text("verdict").notNull(),
  reason: text("reason"),
  evidenceJson: jsonb("evidence_json"),
  resultJson: jsonb("result_json")
});

export const jobs = pgTable("jobs", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  status: text("status").notNull(),
  action: text("action").notNull(),
  argsJson: jsonb("args_json").notNull(),
  contextJson: jsonb("context_json").notNull(),
  error: text("error"),
  resultJson: jsonb("result_json")
});

export const secrets = pgTable("secrets", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  ownerType: text("owner_type").notNull(),
  ownerId: text("owner_id").notNull(),
  key: text("key").notNull(),
  cipherJson: jsonb("cipher_json").notNull()
});
