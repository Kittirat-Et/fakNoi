-- Allow RLS delete policies for snippets, team members, and invitations to execute.
grant delete on table
  public.snippets,
  public.team_members,
  public.team_invitations
to authenticated;
