import { z } from "zod";

export const SyscallSchema = z.object({
  action: z.string().min(1),
  args: z.record(z.any()).default({}),
  context: z.object({
    actorId: z.string().min(1),
    workspaceId: z.string().min(1),
    role: z.enum(["admin", "member", "viewer"])
  })
});
