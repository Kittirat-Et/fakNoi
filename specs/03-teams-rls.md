# Teams and RLS

## User Flow and Edge Cases

- An authenticated user creates a team and becomes owner.
- Owners invite editors or viewers.
- A valid invitation is accepted by the addressed account.
- Owners can revoke memberships and update roles.
- An outsider or revoked member cannot access team content.

## Zod Data Contract

Use `teamInviteSchema` and `teamRoleSchema` from `SPEC.md`.

## RLS and Security Rules

- Enable RLS on teams, members, invitations, snippets, versions, and files.
- Test anon, owner, editor, viewer, and outsider contexts.
- Members may read team membership only for teams they belong to.
- Owners exclusively manage memberships and team settings.
- Team viewers cannot create or edit snippets.

## Acceptance Criteria

- **Given** a team creator, **when** team creation completes, **then** they own the team.
- **Given** an owner, **when** they invite a valid account, **then** an editor/viewer invitation is created.
- **Given** a viewer, **when** they attempt mutation, **then** RLS blocks it.
- **Given** an outsider, **when** they query team content, **then** no rows are returned.
- **Given** revoked membership, **when** the former member requests team content, **then** access is blocked.

