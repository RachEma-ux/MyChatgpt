create table if not exists users (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  google_id text not null unique,
  email text not null unique,
  name text not null,
  picture text,
  role text not null default 'member',
  last_login_at timestamptz
);

create table if not exists sessions (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  user_id bigint not null references users(id) on delete cascade,
  token text not null unique
);

create index if not exists idx_sessions_token on sessions(token);
create index if not exists idx_sessions_expires on sessions(expires_at);
