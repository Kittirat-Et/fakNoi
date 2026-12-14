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

grant usage on schema public to authenticated;

grant select, insert on table
  public.teams,
  public.snippets,
  public.snippet_versions,
  public.snippet_files
to authenticated;

grant select, insert, update on table
  public.team_members,
  public.team_invitations
to authenticated;

grant delete on table
  public.snippets,
  public.team_members,
  public.team_invitations
to authenticated;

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

create or replace function public.create_snippet(
  p_title text,
  p_description text,
  p_team_id uuid,
  p_visibility text,
  p_password_hash text,
  p_expires_at timestamptz,
  p_commit_message text,
  p_files jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_snippet_id uuid;
  v_version_id uuid;
  v_owner_id uuid := auth.uid();
  v_file jsonb;
begin
  if v_owner_id is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  if p_visibility = 'team' and (p_team_id is null or not public.is_team_editor(p_team_id)) then
    raise exception 'FORBIDDEN';
  end if;

  insert into public.snippets (
    slug, owner_id, team_id, title, description, visibility, password_hash, expires_at
  ) values (
    substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
    v_owner_id, p_team_id, p_title, p_description, p_visibility, p_password_hash, p_expires_at
  )
  returning id into v_snippet_id;

  insert into public.snippet_versions (
    snippet_id, version_number, commit_message, created_by
  ) values (
    v_snippet_id, 1, p_commit_message, v_owner_id
  )
  returning id into v_version_id;

  for v_file in select * from jsonb_array_elements(p_files)
  loop
    insert into public.snippet_files (
      version_id, filename, language, content
    ) values (
      v_version_id,
      v_file->>'filename',
      v_file->>'language',
      v_file->>'content'
    );
  end loop;

  return v_snippet_id;
end;
$$;

create or replace function public.create_snippet_version(
  p_snippet_id uuid,
  p_commit_message text,
  p_files jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_team_id uuid;
  v_snippet_owner uuid;
  v_visibility text;
  v_version_id uuid;
  v_next_number integer;
  v_file jsonb;
begin
  if v_owner_id is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_snippet_id::text, 0));

  select team_id, owner_id, visibility
    into v_team_id, v_snippet_owner, v_visibility
  from public.snippets
  where id = p_snippet_id;

  if not found then
    raise exception 'NOT_FOUND';
  end if;

  if v_visibility = 'team' then
    if not public.is_team_editor(v_team_id) then
      raise exception 'FORBIDDEN';
    end if;
  elsif v_snippet_owner <> v_owner_id then
    raise exception 'FORBIDDEN';
  end if;

  select coalesce(max(version_number), 0) + 1
    into v_next_number
  from public.snippet_versions
  where snippet_id = p_snippet_id;

  insert into public.snippet_versions (
    snippet_id, version_number, commit_message, created_by
  ) values (
    p_snippet_id, v_next_number, p_commit_message, v_owner_id
  )
  returning id into v_version_id;

  for v_file in select * from jsonb_array_elements(p_files)
  loop
    insert into public.snippet_files (
      version_id, filename, language, content
    ) values (
      v_version_id,
      v_file->>'filename',
      v_file->>'language',
      v_file->>'content'
    );
  end loop;

  return v_version_id;
end;
$$;

create or replace function public.create_team(p_name text, p_slug text)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_team_id uuid;
  v_owner_id uuid := auth.uid();
begin
  if v_owner_id is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  insert into public.teams (name, slug, owner_id)
  values (p_name, p_slug, v_owner_id)
  returning id into v_team_id;

  insert into public.team_members (team_id, user_id, role)
  values (v_team_id, v_owner_id, 'owner');

  return v_team_id;
end;
$$;

create policy "teams_select_members"
on public.teams for select
using (public.is_team_member(id) or owner_id = auth.uid());

create policy "teams_insert_owner"
on public.teams for insert
with check (owner_id = auth.uid());

create policy "teams_update_owner"
on public.teams for update
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "teams_delete_owner"
on public.teams for delete
using (owner_id = auth.uid());

create policy "team_members_select_members"
on public.team_members for select
using (public.is_team_member(team_id) or user_id = auth.uid());

create policy "team_members_insert_owner_or_invitee"
on public.team_members for insert
with check (
  public.is_team_owner(team_id)
  or exists (
    select 1
    from public.teams team
    where team.id = team_members.team_id
      and team.owner_id = auth.uid()
  )
  or (
    user_id = auth.uid()
    and exists (
      select 1
      from public.team_invitations invitation
      where invitation.team_id = team_members.team_id
        and lower(invitation.email) = lower(coalesce(auth.jwt()->>'email', ''))
        and invitation.accepted_at is null
        and invitation.expires_at > now()
    )
  )
);

create policy "team_members_update_owner"
on public.team_members for update
using (public.is_team_owner(team_id))
with check (public.is_team_owner(team_id) and role in ('owner', 'editor', 'viewer'));

create policy "team_members_delete_owner"
on public.team_members for delete
using (public.is_team_owner(team_id));

create policy "team_invitations_select_owner"
on public.team_invitations for select
using (
  public.is_team_owner(team_id)
  or lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
);

create policy "team_invitations_insert_owner"
on public.team_invitations for insert
with check (public.is_team_owner(team_id) and invited_by = auth.uid());

create policy "team_invitations_update_owner_or_invitee"
on public.team_invitations for update
using (
  public.is_team_owner(team_id)
  or lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
)
with check (
  public.is_team_owner(team_id)
  or lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
);

create policy "team_invitations_delete_owner"
on public.team_invitations for delete
using (public.is_team_owner(team_id));

create policy "snippets_select_private_owner"
on public.snippets for select
using (
  (visibility = 'private' and owner_id = auth.uid())
  or (visibility = 'team' and public.is_team_member(team_id))
);

create policy "snippets_insert_authorized"
on public.snippets for insert
with check (
  owner_id = auth.uid()
  and (
    visibility <> 'team'
    or public.is_team_editor(team_id)
  )
);

create policy "snippets_update_authorized"
on public.snippets for update
using (
  (visibility = 'private' and owner_id = auth.uid())
  or (visibility = 'team' and public.is_team_editor(team_id))
)
with check (
  (visibility = 'private' and owner_id = auth.uid())
  or (visibility = 'team' and public.is_team_editor(team_id))
);

create policy "snippets_delete_owner"
on public.snippets for delete
using (
  owner_id = auth.uid()
  or (visibility = 'team' and public.is_team_owner(team_id))
);

create policy "snippet_versions_select_authorized"
on public.snippet_versions for select
using (
  exists (
    select 1
    from public.snippets snippet
    where snippet.id = snippet_versions.snippet_id
      and (
        (snippet.visibility = 'private' and snippet.owner_id = auth.uid())
        or (snippet.visibility = 'team' and public.is_team_member(snippet.team_id))
      )
  )
);

create policy "snippet_versions_insert_authorized"
on public.snippet_versions for insert
with check (
  created_by = auth.uid()
  and exists (
    select 1
    from public.snippets snippet
    where snippet.id = snippet_versions.snippet_id
      and (
        (snippet.visibility = 'private' and snippet.owner_id = auth.uid())
        or (snippet.visibility = 'team' and public.is_team_editor(snippet.team_id))
      )
  )
);

create policy "snippet_files_select_authorized"
on public.snippet_files for select
using (
  exists (
    select 1
    from public.snippet_versions version
    join public.snippets snippet on snippet.id = version.snippet_id
    where version.id = snippet_files.version_id
      and (
        (snippet.visibility = 'private' and snippet.owner_id = auth.uid())
        or (snippet.visibility = 'team' and public.is_team_member(snippet.team_id))
      )
  )
);

create policy "snippet_files_insert_authorized"
on public.snippet_files for insert
with check (
  exists (
    select 1
    from public.snippet_versions version
    join public.snippets snippet on snippet.id = version.snippet_id
    where version.id = snippet_files.version_id
      and (
        (snippet.visibility = 'private' and snippet.owner_id = auth.uid())
        or (snippet.visibility = 'team' and public.is_team_editor(snippet.team_id))
      )
  )
);
