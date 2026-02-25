# MyChatgpt — AI OS Syscall Kernel

A governance-gated execution layer for AI agents. ChatGPT produces JSON syscalls, your server validates, governs, executes, and audits.

## Architecture

```
ChatGPT (planner) → JSON syscall → /syscall/execute
                                        │
                                   Governance Gate (deny-by-default)
                                        │
                                   Adapter Execution
                                   (fs / Drive / GitHub / S3)
                                        │
                                   Audit Log + Evidence
```

## Stack

- **Runtime**: Node.js + TypeScript + Express
- **DB**: PostgreSQL + Drizzle ORM
- **Governance**: YAML policy file, deny-by-default
- **Secrets**: AES-256-GCM encrypted store
- **Adapters**: Filesystem, Google Drive (OAuth), stubs for GitHub/S3
- **Jobs**: DB-backed queue with polling worker

## Quick Start

```bash
cp .env.example .env
# edit .env with your DATABASE_URL and SECRETS_MASTER_KEY_BASE64
npm install
npm run db:migrate
npm run dev
```

## Usage

```bash
# Write a local artifact
curl -s http://localhost:3001/syscall/execute \
  -H "content-type: application/json" \
  -d '{
    "action": "fs.write",
    "args": { "path": "specs/hello.md", "content": "# Hello\nKernel online" },
    "context": { "actorId": "USER123", "workspaceId": "W1", "role": "admin" }
  }' | jq

# List Drive files
curl -s http://localhost:3001/syscall/execute \
  -H "content-type: application/json" \
  -d '{
    "action": "drive.list",
    "args": {},
    "context": { "actorId": "USER123", "workspaceId": "W1", "role": "admin" }
  }' | jq
```

## Connect Google Drive

Visit: `http://localhost:3001/oauth/google/start?ownerType=user&ownerId=USER123`
