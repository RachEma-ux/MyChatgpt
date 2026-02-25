export type Role = "admin" | "member" | "viewer";

export type SyscallContext = {
  actorId: string;
  workspaceId: string;
  role: Role;
};

export type SyscallRequest = {
  action: string;
  args: Record<string, unknown>;
  context: SyscallContext;
};

export type SyscallHandler = (
  args: any,
  ctx: SyscallContext
) => Promise<any>;
