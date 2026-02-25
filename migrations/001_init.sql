create table if not exists audit_log (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  actor_id text not null,
  workspace_id text not null,
  role text not null,
  action text not null,
  args_json jsonb not null,
  verdict text not null,
  reason text,
  evidence_json jsonb,
  result_json jsonb
);

create table if not exists jobs (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'queued', -- queued|running|succeeded|failed
  action text not null,
  args_json jsonb not null,
  context_json jsonb not null,
  error text,
  result_json jsonb
);

create table if not exists secrets (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  owner_type text not null, -- user|workspace
  owner_id text not null,
  key text not null,        -- e.g. google_oauth_refresh_token
  cipher_json jsonb not null,
  unique(owner_type, owner_id, key)
);

create index if not exists idx_audit_created_at on audit_log(created_at desc);
create index if not exists idx_jobs_status on jobs(status);
