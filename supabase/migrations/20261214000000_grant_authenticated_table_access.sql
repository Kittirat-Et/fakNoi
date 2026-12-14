-- RLS policies restrict rows, but authenticated clients also need table privileges.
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
