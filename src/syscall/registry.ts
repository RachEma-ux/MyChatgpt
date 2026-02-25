import type { SyscallHandler } from "./types.js";
import { fsWrite, fsRead } from "../adapters/filesystem.adapter.js";
import { driveListFiles, driveUploadTextFile } from "../adapters/drive.adapter.js";

export const registry: Record<string, SyscallHandler> = {
  "fs.write": fsWrite,
  "fs.read": fsRead,

  "drive.list": driveListFiles,
  "drive.uploadText": driveUploadTextFile

  // next:
  // "github.commitFile": ...
  // "s3.putObject": ...
};
