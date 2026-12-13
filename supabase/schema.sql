create extension if not exists "pgcrypto";

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique,
  owner_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create table if not exists public.team_invitations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  email text not null,
  role text not null check (role in ('editor', 'viewer')),
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  owner_id uuid not null references auth.users(id),
  team_id uuid references public.teams(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text check (description is null or char_length(description) <= 1000),
  visibility text not null check (visibility in ('private', 'team', 'public_link')),
  password_hash text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (visibility <> 'team' or team_id is not null)
);

create table if not exists public.snippet_versions (
  id uuid primary key default gen_random_uuid(),
  snippet_id uuid not null references public.snippets(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  commit_message text check (commit_message is null or char_length(commit_message) <= 500),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (snippet_id, version_number)
);

create table if not exists public.snippet_files (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.snippet_versions(id) on delete cascade,
  filename text not null check (char_length(filename) between 1 and 255),
  language text not null,
  content text not null,
  created_at timestamptz not null default now(),
  unique (version_id, filename)
);

create index if not exists snippets_slug_idx on public.snippets (slug);
create index if not exists snippets_team_idx on public.snippets (team_id);
create index if not exists snippets_expiration_idx on public.snippets (expires_at);
create index if not exists snippet_versions_lookup_idx on public.snippet_versions (snippet_id, version_number);
create index if not exists snippet_files_version_idx on public.snippet_files (version_id);
create index if not exists team_invitations_token_idx on public.team_invitations (token_hash);

alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_invitations enable row level security;
alter table public.snippets enable row level security;
alter table public.snippet_versions enable row level security;
alter table public.snippet_files enable row level security;

create or replace function public.is_team_member(team_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = is_team_member.team_id
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_team_owner(team_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = is_team_owner.team_id
      and tm.user_id = auth.uid()
      and tm.role = 'owner'
  );
$$;

create or replace function public.is_team_editor(team_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = is_team_editor.team_id
      and tm.user_id = auth.uid()
      and tm.role in ('owner', 'editor')
  );
$$;
