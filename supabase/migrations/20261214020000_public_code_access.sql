-- Publish active code while preserving owner, content, version, file, and expiration data.
update public.snippets
set
  team_id = null,
  visibility = 'public_link',
  password_hash = null
where expires_at is null or expires_at > now();

drop policy if exists "snippets_select_private_owner" on public.snippets;
drop policy if exists "snippets_select_public_active" on public.snippets;
drop policy if exists "snippet_versions_select_authorized" on public.snippet_versions;
drop policy if exists "snippet_versions_select_public_active" on public.snippet_versions;
drop policy if exists "snippet_files_select_authorized" on public.snippet_files;
drop policy if exists "snippet_files_select_public_active" on public.snippet_files;
drop policy if exists "snippets_update_authorized" on public.snippets;
drop policy if exists "snippets_delete_owner" on public.snippets;
drop policy if exists "snippet_versions_insert_authorized" on public.snippet_versions;
drop policy if exists "snippet_files_insert_authorized" on public.snippet_files;

create policy "snippets_select_public_active"
on public.snippets for select
using (
  visibility = 'public_link'
  and (expires_at is null or expires_at > now())
);

create policy "snippets_insert_authorized"
on public.snippets for insert
with check (
  owner_id = auth.uid()
);

create policy "snippets_update_authorized"
on public.snippets for update
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "snippets_delete_owner"
on public.snippets for delete
using (owner_id = auth.uid());

create policy "snippet_versions_select_public_active"
on public.snippet_versions for select
using (
  exists (
    select 1
    from public.snippets snippet
    where snippet.id = snippet_versions.snippet_id
      and snippet.visibility = 'public_link'
      and (snippet.expires_at is null or snippet.expires_at > now())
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
      and snippet.owner_id = auth.uid()
  )
);

create policy "snippet_files_select_public_active"
on public.snippet_files for select
using (
  exists (
    select 1
    from public.snippet_versions version
    join public.snippets snippet on snippet.id = version.snippet_id
    where version.id = snippet_files.version_id
      and snippet.visibility = 'public_link'
      and (snippet.expires_at is null or snippet.expires_at > now())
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
      and snippet.owner_id = auth.uid()
  )
);

grant usage on schema public to authenticated;
grant usage on schema public to anon;

grant select on table
  public.snippets,
  public.snippet_versions,
  public.snippet_files
to anon, authenticated;

revoke all on table public.teams from anon, authenticated;
revoke all on table public.team_members from anon, authenticated;
revoke all on table public.team_invitations from anon, authenticated;

revoke execute on function public.create_team(text, text) from anon, authenticated;
revoke execute on function public.is_team_member(uuid) from anon, authenticated;
revoke execute on function public.is_team_owner(uuid) from anon, authenticated;
revoke execute on function public.is_team_editor(uuid) from anon, authenticated;
