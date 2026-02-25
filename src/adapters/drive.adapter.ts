import { google } from "googleapis";
import { getGoogleOAuthClient } from "./drive.oauth.js";
import { getSecret } from "../secrets/store.js";
import type { SyscallContext } from "../syscall/types.js";

async function driveClient(ctx: SyscallContext) {
  const refresh = await getSecret("user", ctx.actorId, "google_oauth_refresh_token");
  if (!refresh) throw new Error("No Google refresh token stored. Visit /oauth/google/start");

  const oauth2 = getGoogleOAuthClient();
  oauth2.setCredentials({ refresh_token: refresh });

  return google.drive({ version: "v3", auth: oauth2 });
}

export async function driveListFiles(args: { folderId?: string }, ctx: SyscallContext) {
  const drive = await driveClient(ctx);

  const q = args.folderId
    ? `'${args.folderId}' in parents and trashed = false`
    : `trashed = false`;

  const res = await drive.files.list({
    q,
    fields: "files(id,name,mimeType,modifiedTime,size)",
    pageSize: 50
  });

  return { ok: true, files: res.data.files ?? [] };
}

export async function driveUploadTextFile(
  args: { folderId: string; name: string; content: string },
  ctx: SyscallContext
) {
  const drive = await driveClient(ctx);

  const res = await drive.files.create({
    requestBody: {
      name: args.name,
      parents: [args.folderId]
    },
    media: {
      mimeType: "text/markdown",
      body: Buffer.from(args.content, "utf8") as any
    },
    fields: "id,name,webViewLink"
  });

  return { ok: true, file: res.data };
}
