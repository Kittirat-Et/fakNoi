# Team Code Snippet App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete three-phase team code snippet and file sharing application specified in `SPEC.md`.

**Architecture:** Use Next.js App Router for server components, server actions, route handlers, and protected UI; use Supabase Auth and PostgreSQL RLS for identity and authorization; keep protected file access behind server-side gates; create immutable version snapshots in one transaction. Test behavior with Vitest, Supabase Local CLI RLS/integration tests, and Playwright.

**Tech Stack:** Next.js, TypeScript strict mode, Tailwind CSS, shadcn/ui, lucide-react, Supabase Auth/SSR/PostgreSQL, Zod, Shiki, JSZip, FileSaver.js, Vitest, React Testing Library, Supabase Local CLI, Playwright.

**Spec:** `/home/kittirat/Documents/fakNoi/SPEC.md`

## Global Constraints

- Use Next.js App Router with TypeScript strict mode.
- Use Zod for Server Action, API route, and data-contract input validation.
- Use `@supabase/ssr` for cookie-based Supabase authentication.
- Use server-rendered Shiki exclusively; do not install PrismJS or highlight.js.
- Use JSZip and FileSaver.js for client-side ZIP downloads.
- Keep `snippet_files` content out of direct client queries when password or expiration protections apply.
- Never update or delete existing `snippet_versions` or `snippet_files`; every edit inserts a new version and complete file snapshots.
- Enable RLS on every table and verify `anon`, owner, editor, viewer, and outsider behavior.
- Use `password_hash`, never store or expose a raw password or password hash.
- Use `SUPABASE_SERVICE_ROLE_KEY` only in trusted server-side contexts.
- Maximum limits: 120-character team names and snippet titles, 1000-character descriptions, 500-character commit messages, 200 files/version, 255-character filenames, 1 MB/file, 8-128-character passwords, and 7-day invitations.
- Run `npm run test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` before handoff.

## Review Focus

- Traversal-like filenames, duplicate normalized names, and absolute paths must be rejected; add filename tests in Task 2.
- Concurrent version creation must produce one unique next version number; add race/invariant tests in Task 3.
- Public, team, and private visibility must remain isolated even after visibility changes; add RLS/gate tests in Task 5.
- Password failures must not reveal slug existence or expose file contents; add server-action tests in Task 5.
- ZIP downloads must preserve folders and exclude unauthorized/expired files; add Playwright coverage in Task 6.

---

## Task 1: Scaffold the Application and Testing Foundation

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `src/types/database.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `tests/unit/.gitkeep`
- Create: `tests/integration/.gitkeep`
- Create: `tests/e2e/.gitkeep`
- Create: `.env.example`
- Create: `specs/01-foundation-auth.md`
- Create: `specs/02-snippets-versioning.md`
- Create: `specs/03-teams-rls.md`
- Create: `specs/04-security-sharing.md`
- Create: `specs/05-copy-download.md`
- Create: `specs/06-cleanup-polish.md`

**Interfaces:**
- Consumes: `SPEC.md`
- Produces: installed Next.js/Supabase/Vitest/Playwright dependencies and a shared `createClient()` server API for later tasks.

- [ ] **Step 1: Create the six feature specifications with given/when/then acceptance criteria, Zod data contracts, RLS/security rules, and edge cases.**
- [ ] **Step 2: Scaffold Next.js App Router, Tailwind, shadcn/ui, strict TypeScript, Supabase SSR helpers, Vitest, React Testing Library, and Playwright.**
- [ ] **Step 3: Add `.env.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.**
- [ ] **Step 4: Add npm scripts: `test`, `test:unit`, `test:integration`, `test:e2e`, `typecheck`, `lint`, and `build`.**
- [ ] **Step 5: Add a smoke test in `tests/unit/app-smoke.test.ts` that verifies the project test runner is active.**
- [ ] **Step 6: Run `npm run test:unit` and verify the smoke test passes.**
- [ ] **Step 7: Commit the scaffold and specifications.**

## Task 2: Define Schema, Validation, and Filename Safety

**Files:**
- Create: `supabase/schema.sql`
- Create: `supabase/migrations/`
- Create: `src/lib/validation/filename.ts`
- Create: `src/lib/validation/snippet.ts`
- Create: `src/lib/validation/team.ts`
- Test: `tests/unit/filename.test.ts`
- Test: `tests/unit/snippet-validation.test.ts`
- Test: `tests/unit/team-validation.test.ts`

**Interfaces:**
- Produces: `filenameSchema`, `createSnippetSchema`, `createVersionSchema`, `passwordUnlockSchema`, `teamInviteSchema`
- Produces: `normalizeFilename(filename: string): string`
- Produces: database types matching `teams`, `team_members`, `team_invitations`, `snippets`, `snippet_versions`, and `snippet_files`

- [ ] **Step 1: Write failing filename tests for duplicate normalization, absolute paths, `..`, duplicate slashes, backslashes, null bytes, and 255-character limits.**
- [ ] **Step 2: Write failing Zod tests for snippet, version, password, team invite, visibility/team combinations, future expiration, and 1 MB/200-file limits.**
- [ ] **Step 3: Run only these unit tests and verify they fail because implementations do not exist.**
- [ ] **Step 4: Implement `src/lib/validation/filename.ts`, `snippet.ts`, and `team.ts` with exact limits and return typed Zod validation failures.**
- [ ] **Step 5: Implement `supabase/schema.sql` with all tables, UUIDs, unique constraints, indexes, enum/text role values, RLS-enabled tables, and baseline timestamp defaults.**
- [ ] **Step 6: Regenerate or write `src/types/database.ts` and verify names match schema columns and spec interfaces.**
- [ ] **Step 7: Run unit validation tests and `npx tsc --noEmit`; verify both pass.**
- [ ] **Step 8: Commit schema and validation.**

## Task 3: Authentication and Snippet Version Transactions

**Files:**
- Create: `src/app/auth/sign-in/page.tsx`
- Create: `src/app/auth/callback/route.ts`
- Create: `src/app/(protected)/snippets/new/page.tsx`
- Create: `src/app/(protected)/snippets/[slug]/page.tsx`
- Create: `src/app/(protected)/snippets/[slug]/edit/page.tsx`
- Create: `src/app/actions/snippets.ts`
- Create: `src/lib/snippets/service.ts`
- Create: `src/lib/snippets/language.ts`
- Create: `src/components/snippets/snippet-editor.tsx`
- Create: `src/components/snippets/file-editor.tsx`
- Test: `tests/unit/snippet-actions.test.ts`
- Test: `tests/unit/language.test.ts`
- Test: `tests/integration/snippet-version.test.ts`

**Interfaces:**
- Consumes: `createSnippetSchema`, `createVersionSchema`, `filenameSchema`, `database types`
- Produces: `createSnippet(input): Promise<ActionResult<Snippet>>`
- Produces: `createSnippetVersion(input): Promise<ActionResult<SnippetVersion>>`
- Produces: `detectLanguage(filename: string): string`

- [ ] **Step 1: Write failing action tests for authenticated create, owner/editor update, viewer denial, duplicate filenames, invalid paths, v1 creation, and an optional commit message.**
- [ ] **Step 2: Write failing integration tests asserting existing version/file rows cannot be changed and a concurrent update creates unique sequential versions.**
- [ ] **Step 3: Write failing language detection tests for TypeScript, JavaScript, Python, JSON, unknown extensions, and folder-like filenames.**
- [ ] **Step 4: Run tests and verify they fail for missing implementations.**
- [ ] **Step 5: Implement Supabase auth callback/sign-in routes and authenticated route protection.**
- [ ] **Step 6: Implement `createSnippet()` and `createSnippetVersion()` as transactional server actions with Zod validation and immutable inserts only.**
- [ ] **Step 7: Implement language detection and dynamic multi-file editor components.**
- [ ] **Step 8: Run unit and integration tests plus typecheck; verify they pass.**
- [ ] **Step 9: Commit authentication and snippet versioning.**

## Task 4: Teams, Invitations, and RLS Policies

**Files:**
- Create: `src/app/(protected)/teams/new/page.tsx`
- Create: `src/app/(protected)/teams/[slug]/page.tsx`
- Create: `src/app/actions/teams.ts`
- Create: `src/app/actions/invitations.ts`
- Create: `src/lib/teams/service.ts`
- Modify: `supabase/schema.sql`
- Test: `tests/integration/team-rls.test.ts`
- Test: `tests/unit/invitation-validation.test.ts`

**Interfaces:**
- Consumes: `teamInviteSchema`, `teamRoleSchema`, team types
- Produces: `createTeam(input): Promise<ActionResult<Team>>`
- Produces: `inviteTeamMember(input): Promise<ActionResult<TeamInvitation>>`
- Produces: `acceptTeamInvitation(token: string): Promise<ActionResult<void>>`
- Produces: `updateTeamMemberRole(teamId: string, userId: string, role: TeamRole): Promise<ActionResult<void>>`

- [ ] **Step 1: Write failing RLS tests for anon, owner, editor, viewer, and outsider reads/writes across teams and snippets.**
- [ ] **Step 2: Write failing invitation tests for valid invite, unexpired acceptance, expired token, wrong account, revocation, and no self-owner grant.**
- [ ] **Step 3: Run tests and verify they fail before policies/actions exist.**
- [ ] **Step 4: Add all team, member, invitation, snippet, version, and file RLS policies to `supabase/schema.sql` and apply them locally.**
- [ ] **Step 5: Implement team create/invite/accept/revoke/update-role server actions with role checks and Zod validation.**
- [ ] **Step 6: Run team RLS and invitation tests; verify owner/editor/viewer/outsider outcomes pass.**
- [ ] **Step 7: Commit team and RLS implementation.**

## Task 5: Public Links, Password Gates, and Expiration

**Files:**
- Create: `src/app/s/[slug]/page.tsx`
- Create: `src/app/actions/share.ts`
- Create: `src/lib/share/password.ts`
- Create: `src/lib/share/access.ts`
- Create: `src/components/share/password-unlock.tsx`
- Create: `middleware.ts`
- Test: `tests/unit/password.test.ts`
- Test: `tests/unit/share-access.test.ts`
- Test: `tests/integration/public-share.test.ts`

**Interfaces:**
- Consumes: `passwordUnlockSchema`, snippet visibility and expiration fields
- Produces: `unlockPublicSnippet(input): Promise<ActionResult<AuthorizedSnippetPayload>>`
- Produces: `getPublicSnippetMetadata(slug: string): Promise<ActionResult<PublicSnippetMetadata>>`
- Produces: `assertShareAccess(snippet: Snippet, now: Date): "public" | "password" | "expired" | "denied"`

- [ ] **Step 1: Write failing tests for correct/incorrect password, password hash non-exposure, slug privacy, expired links, visibility changes, and no-store headers.**
- [ ] **Step 2: Run tests and verify they fail before share implementation exists.**
- [ ] **Step 3: Implement Argon2id or bcrypt hashing and constant-time verification in server-only modules.**
- [ ] **Step 4: Implement `unlockPublicSnippet()` and public metadata access so expiration and visibility checks occur before file reads.**
- [ ] **Step 5: Ensure direct client Supabase file queries are disabled for public/protected states and protected responses use `Cache-Control: private, no-store`.**
- [ ] **Step 6: Implement share page and password unlock UI.**
- [ ] **Step 7: Run unit and integration share tests; verify all pass.**
- [ ] **Step 8: Commit public share and gatekeeping implementation.**

## Task 6: Syntax Rendering, Copy, Downloads, and Version UI

**Files:**
- Create: `src/app/(protected)/dashboard/page.tsx`
- Create: `src/components/snippets/snippet-viewer.tsx`
- Create: `src/components/snippets/file-viewer.tsx`
- Create: `src/components/snippets/copy-button.tsx`
- Create: `src/components/snippets/download-button.tsx`
- Create: `src/components/snippets/version-switcher.tsx`
- Create: `src/components/snippets/zip-download-button.tsx`
- Create: `src/lib/export/download.ts`
- Create: `src/lib/export/zip.ts`
- Test: `tests/unit/export.test.ts`
- Test: `tests/e2e/snippet-sharing.spec.ts`

**Interfaces:**
- Consumes: authorized `SnippetFile[]` and `SnippetVersion[]`
- Produces: `downloadFile(filename: string, content: string): void`
- Produces: `downloadVersionZip(title: string, versionNumber: number, files: SnippetFile[]): Promise<void>`
- Produces: `renderHighlightedCode(code: string, language: string): Promise<ReactNode | string>`

- [ ] **Step 1: Write failing export unit tests for original filename, nested ZIP paths, safe ZIP names, and excluded unauthorized files.**
- [ ] **Step 2: Write failing E2E tests for create/view, raw clipboard copy, single-file download, ZIP download, and version switching.**
- [ ] **Step 3: Run tests and verify they fail because viewer/export implementations do not exist.**
- [ ] **Step 4: Implement server-side Shiki rendering in Server Components and raw-content copy controls in focused client components.**
- [ ] **Step 5: Implement individual download and JSZip/FileSaver ZIP export while preserving nested filenames.**
- [ ] **Step 6: Implement dashboard, snippet viewer, version switcher, loading, empty, not-found, expired, and unauthorized states.**
- [ ] **Step 7: Run export unit tests and Playwright snippet-sharing tests; verify pass.**
- [ ] **Step 8: Commit syntax, copy, download, and version UI.**

## Task 7: Cleanup, Lifecycle, and UI Polish

**Files:**
- Create: `src/app/api/cleanup-expired/route.ts`
- Create: `src/lib/lifecycle/cleanup.ts`
- Create: `src/components/ui/`
- Modify: relevant app layouts and pages for responsive states
- Test: `tests/unit/cleanup.test.ts`
- Test: `tests/integration/cleanup.test.ts`
- Test: `tests/e2e/security-sharing.spec.ts`

**Interfaces:**
- Produces: `cleanupExpiredSnippets(now: Date): Promise<CleanupResult>`
- Consumes: `SUPABASE_SERVICE_ROLE_KEY` and server-only cleanup context
- Produces: no public or authorized payload for expired snippets

- [ ] **Step 1: Write failing tests for TTL presets, custom future timestamps, past timestamps, cleanup selection, and expired links.**
- [ ] **Step 2: Run tests and verify they fail before cleanup implementation exists.**
- [ ] **Step 3: Implement 1-hour, 24-hour, and 7-day TTL helpers and custom timestamp validation.**
- [ ] **Step 4: Implement a protected cleanup route/job that may delete expired records or their payload after retention.**
- [ ] **Step 5: Apply rate limiting to password unlock and invitation endpoints.**
- [ ] **Step 6: Finish responsive shadcn/ui states and accessible controls for copy, download, lock, expiration, and team actions.**
- [ ] **Step 7: Run lifecycle unit/integration tests and security E2E tests; verify pass.**
- [ ] **Step 8: Commit cleanup and polish.**

## Task 8: Verification and Handoff

**Files:**
- Modify: `HANDOFF.md`
- Modify: `SPEC.md` only if approved implementation decisions require a correction
- Create: `supabase/seed.sql` if required for local RLS test setup
- Create: `.env.local.example` if deployment variables require separation

**Interfaces:**
- Consumes: all prior tasks
- Produces: passing test/build evidence and honest project handoff

- [ ] **Step 1: Run local Supabase and apply `supabase/schema.sql` in an isolated local project.**
- [ ] **Step 2: Run `npm run test:unit` and resolve failures.**
- [ ] **Step 3: Run `npm run test:integration` and resolve RLS/security failures.**
- [ ] **Step 4: Run `npm run test:e2e` and resolve critical flow failures.**
- [ ] **Step 5: Run `npm run test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.**
- [ ] **Step 6: Remove temporary scripts, unused imports, debug logging, and generated temporary files.**
- [ ] **Step 7: Update `HANDOFF.md` using the repository template with exact test counts, remaining failures, and next steps.**
- [ ] **Step 8: Complete a fresh code review of the final branch diff and report only high-confidence bugs.**
