# Team Usability and Delete Snippet

## Intent

Make team workflows effortless (no raw UUIDs, immediate navigation, one-click invite links and acceptance, member role management) and allow snippet owners and team owners to delete snippets safely under existing RLS policies.

## Scope

### 1. Delete snippet action and UI
- **SQL Grants:** Grant `DELETE` on `public.snippets`, `public.team_members`, and `public.team_invitations` to `authenticated` in `supabase/schema.sql` and forward migration `supabase/migrations/20261214010000_grant_delete_privileges.sql`. Existing `"snippets_delete_owner"` RLS restricts deletion to the snippet owner or team owner.
- **Validation:** `deleteSnippetSchema` (`{ snippetId: z.string().uuid() }`).
- **Server Action (`deleteSnippet`):**
  - Verifies authentication and validates `snippetId`.
  - Checks snippet ownership or team owner role before deleting (`FORBIDDEN` otherwise).
  - Revalidates `/`, `/dashboard`, and `/teams`.
- **UI (`DeleteSnippetButton`):**
  - Shown in `SnippetToolbar` only when `canDelete` is true.
  - Uses inline two-step confirmation (`Delete` -> `Confirm delete` / `Cancel`) and redirects to `/dashboard` (or the team page) on success.

### 2. Easy team workflows
- **Team Creation (`/teams/new`):** Redirect to `/teams/[slug]` immediately after creation.
- **Snippet Creation (`/snippets/new` & `SnippetEditor`):**
  - Replace the raw `Team ID` UUID text input with a `Team` dropdown populated with the user's editable teams (`owner` or `editor`).
  - Support `/snippets/new?team=<slug>` pre-selection and redirect to `/snippets/[slug]` after creation.
  - Offer a direct `"Create a team"` link if the user has no editable teams.
- **Invitations & Member Management (`/teams/[slug]`, `/teams/invite`, `/dashboard`):**
  - `inviteTeamMember` returns a one-time `inviteToken` alongside the stored invitation record (only `token_hash` is persisted in PostgreSQL).
  - `/teams/[slug]` displays team snippets, members (with role update and removal for team owners), and an inline invite form that produces a copyable `/teams/invite?token=...` URL plus pending invitation revocation.
  - `/teams/invite` accepts `?token=...` with a single confirmation action; `/dashboard` surfaces pending invitations addressed to the signed-in user's email for one-click acceptance.

## Acceptance criteria

- **Given** a `deleteSnippet` request with an invalid ID or unauthenticated user, **when** validated, **then** it rejects without mutating data.
- **Given** a snippet viewer with `canDelete={true}`, **when** `Delete` then `Confirm delete` are clicked, **then** `deleteSnippet` is called and the user returns to `/dashboard`.
- **Given** a viewer without delete permission (`canDelete={false}`), **when** the snippet toolbar renders, **then** no `Delete` button is shown.
- **Given** a `SnippetEditor` with editable teams, **when** `Team` visibility is selected, **then** a team selector lists team names instead of a raw UUID input.
- **Given** a team management panel for an owner, **when** an invitation is submitted, **then** a copyable `/teams/invite?token=...` link is displayed.
- **Given** a pending invitation banner or invite page, **when** the addressed user accepts, **then** `acceptTeamInvitation` or `acceptInvitationById` joins the team.
