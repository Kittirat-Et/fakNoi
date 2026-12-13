# Project Specification: Team Code Snippet and File Sharing App

**Source of truth:** `BRIEF.md`  
**Target scope:** Complete MVP across Phases 1-3  
**Status:** Approved specification for implementation planning

## 1. Product Summary

Build a serverless web application for small development teams, study groups, and close collaborators to create, organize, share, version, copy, and download code snippets and small multi-file projects.

The product combines:

- GitHub Gist/Pastebin-style snippet sharing
- Team-scoped private collaboration
- Optional public, password-protected, and expiring links
- Immutable file snapshots
- Copy and download workflows
- Supabase authentication and PostgreSQL RLS
- Server-rendered Shiki syntax highlighting

## 2. Goals

1. Let authenticated users create and view single-file or multi-file snippets.
2. Let team members collaborate according to explicit owner, editor, and viewer roles.
3. Let users share selected snippets externally through `private`, `team`, or `public_link` visibility.
4. Preserve every edit as an immutable, sequential version.
5. Provide copy, individual-file download, and client-side ZIP download.
6. Prevent direct client access to password-protected or expired snippet files.
7. Require no custom backend infrastructure beyond Next.js server capabilities and Supabase.

## 3. Non-Goals

- Real-time collaborative editing or presence indicators
- Git repository hosting or pull-request workflows
- Branching, merging, cherry-picking, or distributed Git semantics
- Built-in code execution or sandboxed terminals
- Public comments, reactions, ratings, or social feeds
- Unlimited or enterprise-scale team administration
- Support for binary file contents
- Full-text search outside the title, description, and filename fields

## 4. Users and Roles

### 4.1 Product Roles

| Role | Meaning |
|---|---|
| `owner` | Creates or owns a team/snippet and may manage team membership, settings, deletion, and all content |
| `editor` | May create snippets and create new immutable versions; may edit metadata and content they are permitted to manage |
| `viewer` | May read team snippets and versions but may not create or modify content |

An implementation may expose additional UI concepts such as `admin`, but every authorization decision must map to one of these three persisted roles.

### 4.2 Snippet Visibility

| Visibility | Authenticated team access | External access |
|---|---|---|
| `private` | Only the owner, where no team is assigned, or explicitly authorized team members | None |
| `team` | Explicitly authorized team members | None |
| `public_link` | Team owner/editors/viewers according to membership | Anyone with the slug, subject to password and expiration controls |

Changing `public_link` to `private` or `team` immediately revokes external access.

## 5. User Flows

### 5.1 Authentication

1. A visitor chooses GitHub OAuth or email authentication.
2. Supabase creates or resolves the authenticated user.
3. The application establishes the current user session through `@supabase/ssr`.
4. Protected routes redirect unauthenticated visitors to sign-in.
5. Sign-out invalidates the browser session and returns the visitor to the public entry point.

### 5.2 Create a Snippet

1. An authenticated owner/editor opens Create.
2. The user enters title, optional description, visibility, optional team, optional expiration, and optional password.
3. The user adds one or more text files.
4. The app validates filenames and contents.
5. The app creates the snippet and `v1` in one database-backed operation or server action.
6. The app redirects to the snippet detail page.

### 5.3 Edit a Snippet

1. An authenticated owner/editor opens an editable snippet.
2. The user changes metadata and/or file contents.
3. The user optionally enters a commit/change note.
4. The app creates a new `snippet_versions` row with the next sequential version number.
5. The app inserts only new `snippet_files` rows associated with that version.
6. Existing `snippet_versions` and `snippet_files` rows remain unchanged.

### 5.4 View and Download

1. The server verifies authentication and/or share-link access.
2. The server retrieves the snippet metadata and selected immutable version.
3. The server performs server-side language detection and Shiki rendering.
4. The UI presents files with clean VS Code-grade syntax highlighting and copy controls.
5. Copy uses the Clipboard API and copies raw text, not highlighted HTML.
6. Individual downloads use the file's original path and extension.
7. ZIP downloads include every file in the selected version and preserve folder-like paths.

### 5.5 Unlock a Password-Protected Share

1. The visitor opens `/s/[slug]`.
2. The server validates that the snippet exists, is `public_link`, and has not expired.
3. If password protected, the UI requests the password.
4. The password is submitted only to a Next.js Server Action or Route Handler.
5. The server verifies the password against `password_hash`.
6. On success, the server returns file contents and/or an authorized view payload.
7. On failure, the server returns a generic invalid-password response and the UI remains locked.

### 5.6 Expiration

1. A snippet may use no expiration or a preset/custom future timestamp.
2. Every read and ZIP/copy/download access path checks `expires_at > now()`.
3. Access is denied immediately after expiration.
4. Expired public/private/team snippets are not read through direct client Supabase queries.
5. A scheduled cleanup job may delete or anonymize expired records after their retention period.

### 5.7 Teams and Invitations

1. An owner creates a team.
2. The owner sends an invitation by email.
3. The invitation specifies `owner`, `editor`, or `viewer`.
4. An invite must be accepted while signed into the invited account.
5. Accepting creates a `team_members` row and removes/redeems the invitation.
6. Revoking an invitation or membership removes future access immediately.
7. An owner may transfer or remove ownership only according to RLS and owner safeguards.

## 6. Functional Requirements

### 6.1 Snippet Storage

- FR-001: Support one or more text files under one snippet.
- FR-002: Preserve folder-like filenames such as `src/utils/helper.js`.
- FR-003: Detect language from filename and extension; fall back to plain text.
- FR-004: Store language explicitly on each file snapshot.
- FR-005: Display all files in a selected version without requiring navigation to another snippet.
- FR-006: Reject empty snippets and duplicate filenames within the same version.
- FR-007: Prevent directory traversal and absolute paths in filenames.
- FR-008: Normalize filename separators to `/`.
- FR-009: Automatically create `v1` for every newly created snippet.
- FR-010: Create a unique sequential version number for every update.

### 6.2 Copy and Export

- FR-011: Copy raw file content using the Clipboard API.
- FR-012: Show success or failure feedback after copy.
- FR-013: Download one file with its original basename and extension.
- FR-014: Bundle the selected version in browser code using JSZip.
- FR-015: Name the ZIP with a safe, slug-derived snippet title and version number.
- FR-016: Preserve nested relative folders in the ZIP.
- FR-017: Never require the server to generate ZIP bytes.
- FR-018: Download only files from an already authorized version.

### 6.3 Security and Lifecycle

- FR-019: Hash passwords with Argon2id or bcrypt before storage.
- FR-020: Never expose the raw password or password hash in client bundles or UI payloads.
- FR-021: Verify passwords only in a Server Action or Route Handler.
- FR-022: Validate expiration on every protected read path.
- FR-023: Do not cache protected file payloads in public/CDN caches.
- FR-024: Add `Cache-Control: private, no-store` to protected responses.
- FR-025: Provide preset TTL options of 1 hour, 24 hours, and 7 days.
- FR-026: Allow a custom future timestamp.
- FR-027: Reject expiration timestamps in the past or too far in the future if a maximum is configured.
- FR-028: Support scheduled cleanup of expired records.

### 6.4 Versioning

- FR-029: Never update or delete existing `snippet_versions` or `snippet_files`.
- FR-030: Every edit transaction inserts a version and all of that version's file snapshots.
- FR-031: Store an optional commit/change note.
- FR-032: Render version numbers in ascending chronological order.
- FR-033: Let authorized users switch, copy, and download any readable version.
- FR-034: Do not allow one version to mutate as later versions are created.

### 6.5 Teams

- FR-035: Authenticated users may create teams.
- FR-036: The team creator becomes `owner`.
- FR-037: Owners may invite, revoke, promote, demote, or remove members.
- FR-038: Editors may create snippets for the team and update team snippets.
- FR-039: Viewers may list and read team snippets but cannot create or update.
- FR-040: Membership changes take effect for all subsequent requests.

## 7. Data Contract

### 7.1 Zod Schemas

All Server Action and API inputs must be validated with Zod. The following schemas are the required baseline:

```ts
import { z } from "zod";

const filenameSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .regex(/^[^<>:"|?*\\\x00-\x1F]+$/)
  .refine((value) => !value.startsWith("/"))
  .refine((value) => !value.split("/").includes(".."))
  .refine((value) => !value.includes("//"));

const visibilitySchema = z.enum(["private", "team", "public_link"]);
const teamRoleSchema = z.enum(["owner", "editor", "viewer"]);

const createSnippetSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional(),
  teamId: z.string().uuid().nullable(),
  visibility: visibilitySchema,
  password: z.string().min(8).max(128).optional(),
  expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
  commitMessage: z.string().trim().max(500).optional(),
  files: z
    .array(
      z.object({
        filename: filenameSchema,
        content: z.string().max(1_048_576),
      }),
    )
    .min(1)
    .max(200),
});

const createVersionSchema = z.object({
  snippetId: z.string().uuid(),
  commitMessage: z.string().trim().max(500).optional(),
  files: z
    .array(
      z.object({
        filename: filenameSchema,
        content: z.string().max(1_048_576),
      }),
    )
    .min(1)
    .max(200),
});

const passwordUnlockSchema = z.object({
  slug: z.string().min(1).max(32),
  password: z.string().min(1).max(128),
});

const teamInviteSchema = z.object({
  teamId: z.string().uuid(),
  email: z.string().email().max(320),
  role: teamRoleSchema.refine((role) => role !== "owner"),
});
```

Additional rules:

- `teamId` must be present when `visibility === "team"`.
- `public_link` must include a valid team or non-team ownership context.
- Duplicate normalized filenames are invalid within one version.
- `expiresAt`, if provided, must be in the future.
- `password`, if provided, must be used only to generate `password_hash`.
- All IDs are UUIDs except public slugs, which are URL-safe short identifiers.

### 7.2 TypeScript Interfaces

The generated database types must preserve these domains:

```ts
export type Visibility = "private" | "team" | "public_link";
export type TeamRole = "owner" | "editor" | "viewer";

export interface Team {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  teamId: string;
  userId: string;
  role: TeamRole;
  createdAt: string;
  updatedAt: string;
}

export interface Snippet {
  id: string;
  slug: string;
  ownerId: string;
  teamId: string | null;
  title: string;
  description: string | null;
  visibility: Visibility;
  passwordHash: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetVersion {
  id: string;
  snippetId: string;
  versionNumber: number;
  commitMessage: string | null;
  createdBy: string;
  createdAt: string;
}

export interface SnippetFile {
  id: string;
  versionId: string;
  filename: string;
  language: string;
  content: string;
  createdAt: string;
}
```

## 8. Database Specification

### 8.1 Tables

`teams`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, default UUID |
| `name` | Text | Required, 1-120 chars |
| `slug` | Text | Unique, URL-safe |
| `owner_id` | UUID | References authenticated user |
| `created_at` | Timestamptz | Default now |
| `updated_at` | Timestamptz | Default now |

`team_members`

| Column | Type | Constraints |
|---|---|---|
| `team_id` | UUID | Composite primary key with `user_id` |
| `user_id` | UUID | Composite primary key with `team_id` |
| `role` | Enum/Text | `owner`, `editor`, or `viewer` |
| `created_at` | Timestamptz | Default now |
| `updated_at` | Timestamptz | Default now |

`team_invitations`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `team_id` | UUID | References team |
| `email` | Text | Required |
| `role` | Enum/Text | `editor` or `viewer` |
| `token_hash` | Text | Unique |
| `invited_by` | UUID | References authenticated user |
| `expires_at` | Timestamptz | Required |
| `accepted_at` | Timestamptz | Nullable |
| `created_at` | Timestamptz | Default now |

`snippets`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `slug` | Text | Unique, URL-safe |
| `owner_id` | UUID | References authenticated user |
| `team_id` | UUID | Nullable reference |
| `title` | Text | Required, 1-120 chars |
| `description` | Text | Nullable, max 1000 chars |
| `visibility` | Enum/Text | `private`, `team`, or `public_link` |
| `password_hash` | Text | Nullable |
| `expires_at` | Timestamptz | Nullable |
| `created_at` | Timestamptz | Default now |
| `updated_at` | Timestamptz | Default now |

`snippet_versions`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `snippet_id` | UUID | References snippet |
| `version_number` | Integer | Positive, unique per snippet |
| `commit_message` | Text | Nullable, max 500 chars |
| `created_by` | UUID | References authenticated user |
| `created_at` | Timestamptz | Default now |

`snippet_files`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `version_id` | UUID | References snippet version |
| `filename` | Text | Required, max 255 chars |
| `language` | Text | Required |
| `content` | Text | Required, max 1 MB per file |
| `created_at` | Timestamptz | Default now |

### 8.2 Required Database Rules

- Enable RLS on every table.
- Use database constraints for visibility validity, positive version numbers, unique `(snippet_id, version_number)`, and unique normalized `(version_id, filename)`.
- Never update or delete existing snippet version/file rows.
- Cascade from snippet deletion only through an intentionally authorized owner action.
- Cascade team/member deletion as an owner-authorized database operation.
- Add indexes for snippet slug, team snippet listing, version lookup, file version lookup, expiration cleanup, and invitation token lookup.
- Maintain all SQL in `supabase/schema.sql` or sequential `supabase/migrations/*.sql`.
- Regenerate/update `src/types/database.ts` after every schema change.

## 9. Row Level Security

### 9.1 Helper Conditions

The implementation must define equivalent SQL predicates for:

- Is authenticated
- Is team owner
- Is team editor
- Is team member
- Is snippet owner
- Is a valid public link
- Has not expired

### 9.2 Table Policies

**Teams**

- Owners may update and delete their team.
- Authenticated team members may read team metadata.
- A newly authenticated creator may insert one team and become owner.

**Team Members**

- Owners may insert, update, and delete membership rows.
- Members may read membership for teams they belong to.
- Members may not grant themselves or alter roles.
- An authenticated user may read or accept an invitation addressed to their account when the token has been validated server-side.

**Snippets**

- Owners may read and update private snippets they own.
- Team owners/editors/viewers may read team snippets according to visibility and membership.
- Team owners/editors may create and update team snippets.
- Public snippets may be read only through the public-link gate for metadata and by a server action for files.
- Direct anonymous reads of `public_link` file content are prohibited.
- Private snippets must never be readable anonymously.

**Snippet Versions and Files**

- Versions/files are readable only when the parent snippet is readable under the current authentication/public gate.
- Only the snippet owner or an authorized team editor/owner may insert versions and files.
- Updates/deletes of existing version/file rows are prohibited.

**Invitations**

- Owners may create and revoke invitations.
- The invited account may redeem a valid, unexpired invitation.
- Anonymous users may not enumerate invitations.

### 9.3 Required RLS Test Roles

Every authorization change must be tested under:

- `anon`
- `authenticated_owner`
- `team_editor`
- `team_viewer`
- `team_outside_user`

Tests must prove unauthorized reads, writes, version inserts, role changes, and direct file queries are blocked.

## 10. Server-Side Gatekeeping

Password-protected and expiring snippets require a Next.js Server Action or Route Handler. The handler must:

1. Resolve the snippet through controlled server context.
2. Reject unless `visibility === "public_link"`.
3. Reject when `expires_at <= now()`.
4. Reject without a password for password-protected links.
5. Use constant-time password verification.
6. Fetch only `snippet_files` for an authorized version after all checks pass.
7. Return no raw `password_hash`, invitation token, service role key, or unrelated snippet data.
8. Set `Cache-Control: private, no-store`.

`SUPABASE_SERVICE_ROLE_KEY` may be used only in trusted server contexts for strictly necessary gatekeeping or cleanup. It must never be browser-accessible or prefixed with `NEXT_PUBLIC_`.

## 11. UI Requirements

- Responsive layout for desktop and mobile.
- Tailwind CSS plus shadcn/ui components.
- Tailwind and shadcn tokens must provide clear accessible focus states.
- Create/edit screens support dynamic add/remove file entries.
- Filenames are editable and are visibly validated.
- Snippet details show title, description, visibility, team, expiration, and latest version.
- Version history is selectable.
- Copy and download feedback is visible and concise.
- Password unlock uses a focused modal or dedicated state.
- Expired or missing snippets show a generic not-found/expired state.
- Password failures do not reveal whether a slug exists.
- Loading, empty, error, and unauthorized states are provided.
- Lucide icons may be used for copy, download, lock, expiration, and team actions.

## 12. Syntax Highlighting

- Use Shiki on the server.
- Do not install or use PrismJS or highlight.js.
- Do not perform syntax highlighting with a client-side package.
- Server Components fetch authorized content and render highlighted markup.
- Copy controls copy raw content from server-authorized state.
- Highlighted markup must not add text nodes that interfere with clipboard content.
- Unsupported languages render as plain text.

## 13. Validation and Limits

The following limits are baseline implementation constraints:

| Item | Limit |
|---|---|
| Team name | 1-120 characters |
| Snippet title | 1-120 characters |
| Description | 1,000 characters |
| Commit message | 500 characters |
| Files per version | 1-200 |
| Filename | 255 characters |
| File content | 1 MB |
| Password | 8-128 characters |
| Public slug | 8-32 URL-safe characters |
| Team invitation lifetime | 7 days |

Limits must be enforced in Zod, database constraints where practical, and UI feedback.

## 14. Error Model

Server Actions should return typed, user-safe results instead of throwing raw errors.

```ts
type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ActionErrorCode; message: string } };

type ActionErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "EXPIRED"
  | "INVALID_PASSWORD"
  | "VALIDATION_ERROR"
  | "VERSION_CONFLICT"
  | "DATABASE_ERROR";
```

Client UI must not display database error details or sensitive internal identifiers.

## 15. Phased Delivery

### Phase 1: MVP Foundation

- Next.js App Router setup
- Supabase Auth with GitHub and email
- Database schema and generated TypeScript types
- Basic snippet create/view/edit flow
- Single and multi-file support
- Server-side Shiki highlighting
- Copy, individual download, and ZIP download

### Phase 2: Teams and Versioning

- Team creation and membership
- Team invitations
- Owner/editor/viewer RLS
- Immutable version creation
- Commit/change notes
- Version switch/copy/download

### Phase 3: Security and Polish

- Public share links
- Password protection
- Expiration presets and custom timestamps
- Server-side gatekeeping
- Scheduled cleanup
- Responsive UI refinements
- Loading, error, empty, and unauthorized states

## 16. Acceptance Criteria

### Authentication

- **Given** an unauthenticated visitor, **when** they open an authenticated route, **then** they are redirected to sign-in.
- **Given** a valid GitHub or email session, **when** it is established, **then** the user is recognized and protected actions may proceed according to RLS.
- **Given** a signed-in visitor, **when** they sign out, **then** protected routes are no longer accessible.

### Snippet Creation

- **Given** an authenticated owner/editor, **when** they submit a valid snippet, **then** `v1` and its file snapshots are created atomically.
- **Given** a snippet with duplicate filenames, **when** submitted, **then** validation rejects the snippet.
- **Given** a filename containing `..`, an absolute path, or traversal separators, **when** submitted, **then** validation rejects it.
- **Given** more than 200 files or one file above 1 MB, **when** submitted, **then** validation rejects it.

### Versioning

- **Given** an authorized editor, **when** they save an update, **then** a new sequential version is created and prior versions remain unchanged.
- **Given** a read-only viewer, **when** they attempt an update, **then** RLS blocks the operation.
- **Given** multiple versions, **when** a user switches versions, **then** only that version's files are shown, copied, or downloaded.

### Copy and Export

- **Given** a readable file, **when** copy is activated, **then** raw file content is copied.
- **Given** a readable file, **when** download is activated, **then** a file with the original filename and extension is downloaded.
- **Given** a readable multi-file version, **when** ZIP download is activated, **then** a ZIP containing all files and folder paths is downloaded.

### Team Permissions

- **Given** a team owner, **when** they invite a member, **then** the member receives an editor or viewer role.
- **Given** a team viewer, **when** they attempt to create or edit a team snippet, **then** the operation is blocked.
- **Given** a revoked team member, **when** they request team content, **then** access is revoked immediately.
- **Given** an outsider, **when** they query private or team snippets, **then** RLS blocks the read.

### Password Protection

- **Given** a password-protected public link, **when** a user requests files before unlocking, **then** no file content is returned.
- **Given** the correct password, **when** unlocked, **then** authorized file content is returned once expiration and visibility checks pass.
- **Given** an incorrect password, **when** submitted, **then** no file content is returned and the UI shows a generic failure.
- **Given** a password-protected link, **when** its password is stored, **then** only a salted password hash is persisted.

### Expiration

- **Given** a snippet past `expires_at`, **when** any read or download is attempted, **then** access is denied.
- **Given** a 1-hour, 24-hour, or 7-day preset, **when** created, **then** `expires_at` is set to the corresponding future timestamp.
- **Given** a custom timestamp in the past, **when** submitted, **then** validation rejects it.

### Public Links

- **Given** a `public_link` that is unprotected and unexpired, **when** a visitor opens its slug, **then** the authorized public view is returned.
- **Given** a `team` or `private` snippet, **when** a visitor opens a guessed public slug, **then** no public content is returned.
- **Given** a public link changed to private/team visibility, **when** a visitor uses the old public URL, **then** access is blocked.

### RLS

- **Given** an anonymous client, **when** querying private/team snippet files directly, **then** no rows are returned.
- **Given** a team viewer, **when** querying a readable team snippet, **then** read access succeeds and mutation access fails.
- **Given** a team outsider, **when** querying team metadata or snippets, **then** RLS blocks access.

## 17. Testing Strategy

### Unit Tests

Use Vitest for:

- Zod validation
- Filename normalization and traversal prevention
- Language detection
- Duplicate filename detection
- Slug and ZIP filename helpers
- Password hashing/verification boundaries
- Action result and error mapping

### Integration and RLS Tests

Use Supabase Local CLI for:

- Authentication and team membership policies
- Owner/editor/viewer mutations
- Public/private/team visibility
- Direct anonymous file access
- Password gate behavior
- Expiration enforcement
- Immutable version/file inserts
- Invitation acceptance and revocation

### Server Action Tests

Test:

- Valid create and version operations
- Unauthorized create/update
- Password success/failure
- Expired and missing snippets
- Cache headers
- No hash/content leakage

### E2E Tests

Use Playwright for:

- GitHub/email sign-in
- Create and view a multi-file snippet
- Copy raw content
- Download one file
- Download a ZIP
- Switch versions
- Invite and accept team membership
- Unlock with a password
- Rejected password
- Expired public link

## 18. Operational Requirements

- Store secret values only in server environment variables.
- Provide these standard variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- Use `@supabase/ssr` for cookie-based Next.js Auth.
- Run all database operations under RLS except narrowly approved server-side gatekeeping or cleanup.
- Add a scheduled cleanup mechanism for expired records.
- Add logging for authorization failures without logging passwords or file contents.
- Apply rate limiting to password unlock and invitation endpoints.
- Use HTTPS in deployed environments.
- Add accessible labels and keyboard operation for all interactive controls.

## 19. Explicit Assumptions

The following reasonable defaults close brief gaps and remain binding unless changed by the project owner:

1. The full roadmap is delivered; no phase is optional.
2. Public links do not require team membership or user authentication.
3. Passwords protect public links only; private/team snippets rely on RLS.
4. Team owners and editors may update snippets; team viewers may only read.
5. Team creation is available to any authenticated user.
6. Invitations use email and require Supabase-authenticated acceptance.
7. Version edits preserve or replace the file set through a new complete snapshot.
8. Expired snippets remain in storage for cleanup rather than being inaccessible then immediately deleted.
9. Public slug access is resolved by slug but file reads remain server-gated.
10. One max file size of 1 MB and 200 files per version is applied for MVP safety.
11. The free tier does not add client-side or infrastructure SLA guarantees.

## 20. Open Decisions Deferred to Implementation

The following can be settled through normal implementation conventions without changing product scope:

- Final visual theme and shadcn component composition
- Exact public slug alphabet and length
- Whether cleanup uses Supabase scheduled functions, pg_cron, or a Vercel job
- Whether team ownership is transferable
- Whether private snippets may exist outside a team
- Exact expired-record retention duration

## 21. Implementation Exit Criteria

The specification is implemented only when:

- All acceptance criteria have corresponding automated tests.
- Unit, RLS/integration, server-action, and critical E2E suites pass.
- Protected file content is never available through direct client queries.
- Existing snippets, versions, and files cannot be mutated outside the immutable version flow.
- Supabase RLS is enabled for every table.
- TypeScript strict mode passes.
- Lint and production build pass.
- `HANDOFF.md` reflects the final implementation status honestly.
