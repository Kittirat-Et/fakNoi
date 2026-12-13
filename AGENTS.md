# AI Agent Operational Guidelines

This document defines the mandatory workflows, architectural guardrails, Spec-Driven Development (SDD) and Test-Driven Development (TDD) protocols, coding standards, and handoff procedures for any AI coding assistant (e.g., Cursor, GitHub Copilot, Claude Code, Windsurf) working on this repository.

## 1. Project Context & Source of Truth

* **Primary Blueprint:** Always read `BRIEF.md` before starting any task to align with the system architecture (Next.js App Router + Supabase BaaS), database schema, and phased roadmap.
* **Current State:** Always read `HANDOFF.md` (if present) at the beginning of a session to understand the active specification, latest test suite status, known issues, and immediate next steps.
* **Feature Specifications:** All feature requirements live in `specs/` (`specs/01-*.md`, etc.). Treat these specs as the binding contract for implementation and testing.

## 2. SDD & TDD Execution Protocol (STRICT)

Every feature, bug fix, or database change MUST follow the **Spec $\rightarrow$ Red $\rightarrow$ Green $\rightarrow$ Refactor $\rightarrow$ Handoff** cycle:

### 2.1 Spec-Driven Development (No Code Without Spec)
* Never write production or test code for a feature until a corresponding specification file exists in `specs/<nn>-<feature-name>.md`.
* Every specification file MUST include:
  1. **User Flow & Edge Cases**
  2. **Data Contract (Zod Schemas & TypeScript Interfaces)**
  3. **RLS & Security Rules**
  4. **Acceptance Criteria** written in clear `Given / When / Then` format.

### 2.2 Test-Driven Development (Red-Green-Refactor)
1. **Red Phase (Write Failing Tests First):**
   * Translate every Acceptance Criterion in the active spec into automated tests under `tests/unit/`, `tests/integration/`, or `tests/e2e/`.
   * Run `npm run test` to verify that the new tests **fail** for the expected reasons before writing implementation code.
2. **Green Phase (Minimal Implementation):**
   * Write the minimum clean production code required to make all tests pass.
3. **Refactor Phase:**
   * Improve readability, eliminate duplication, and optimize performance while keeping the entire test suite green.

### 2.3 BaaS & RLS Testing Standards
* **Testing Stack:** Use **Vitest** (+ React Testing Library) for unit and server-action tests, **Supabase Local CLI** (`supabase start`) for database/RLS integration tests, and **Playwright** for critical E2E flows (copying code, downloading ZIPs, password unlocking).
* **Multi-Role RLS Verification:** Whenever testing database policies, explicitly test against distinct user contexts (`anon`, `authenticated_owner`, `team_member`, and `outsider`) to prove unauthorized access is blocked.

## 3. BaaS Architecture & Security Guardrails (CRITICAL)

* **Server-Side Gatekeeping (No Client Bypass):** Never fetch or expose `snippet_files` directly from Client Components for password-protected or expiring snippets. All access checks (`password_hash` verification and `expires_at > now()` validation) MUST occur inside **Next.js Server Actions** or **Route Handlers** before returning file contents to the client.
* **Row Level Security (RLS) First:** Never rely solely on frontend UI checks for team permissions. Every table in Supabase MUST have RLS enabled with explicit policies enforcing `owner`, `editor`, and `viewer` access rules.
* **Key Isolation:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client-side code, browser bundles, or any variable prefixed with `NEXT_PUBLIC_`. Only use the service role key inside trusted server-side contexts when bypassing RLS is strictly necessary (e.g., server-side password gatekeeping or automated cleanup jobs).
* **Immutable Versioning:** Never execute `UPDATE` or `DELETE` on existing rows in `snippet_files` when a user edits a snippet. Always `INSERT` a new sequential record in `snippet_versions` and attach the new snapshot of files to that `version_id`.

## 4. Tech Stack Constraints & Coding Conventions

To prevent dependency bloat and maintain consistency across sessions, strictly adhere to the following stack:

* **Framework:** Next.js (App Router) with TypeScript (`strict` mode).
* **Styling & UI:** Tailwind CSS + `shadcn/ui` + `lucide-react` for icons.
* **Validation:** `zod` for all Server Action inputs, API payloads, and spec data contracts.
* **Database & Auth:** Supabase (`@supabase/ssr` for Next.js App Router cookie-based auth).
* **Syntax Highlighting:** Use **Shiki** exclusively (rendered on the server). Do NOT install `prismjs`, `highlight.js`, or client-side syntax highlighters.
* **Client-Side ZIP Bundling:** Use **JSZip** + **FileSaver.js** in the browser to bundle multi-file snippets into `.zip` archives.
* **Component Separation:** Keep data fetching and syntax highlighting inside **Server Components**. Isolate interactive elements (clipboard copy buttons, password unlock modals, dynamic multi-file editors) into small, focused **Client Components**.
* **Standard Environment Variables:**
  * `NEXT_PUBLIC_SUPABASE_URL`
  * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  * `SUPABASE_SERVICE_ROLE_KEY`

## 5. Database & Schema Discipline

* **Single Source of Truth:** Maintain all SQL table definitions, indexes, triggers, and RLS policies in `supabase/schema.sql` (or sequential files under `supabase/migrations/`).
* **Type Synchronization:** Whenever the database schema is modified, immediately regenerate or update the corresponding TypeScript interfaces/types (`src/types/database.ts`) so frontend, backend, and test suites remain type-safe.

## 6. Pre-Handoff Verification Gate

Before concluding your work or writing `HANDOFF.md`, you **MUST** verify the codebase:

1. **Test Suite:** Run `npm run test` (and E2E tests if UI flows changed) and verify all implemented tests pass.
2. **Type Check:** Run `npx tsc --noEmit` (or `npm run typecheck`) and resolve all TypeScript errors.
3. **Lint & Build Check:** Run `npm run lint` and ensure there are no breaking errors.
4. **Clean Workspace:** Remove any temporary test scripts, unused imports, or debug `console.log` statements.
5. **Honest Status:** Document any intentional failing tests (if pausing mid-Red phase), untested edge cases, or pending manual steps in `HANDOFF.md`.

## 7. Mandatory Task Completion Protocol (`HANDOFF.md`)

**CRITICAL RULE:** Whenever you finish a task, implement a feature, fix a bug, or reach a stopping point, you **MUST** update `HANDOFF.md` in the root directory before ending your response.

* **Overwrite Policy:** Overwrite `HANDOFF.md` with the current project state (keep a brief log of only the last 2–3 completed tasks to avoid context bloat).

### Required Template for `HANDOFF.md`

```markdown
# Project Handoff Summary

**Last Updated:** [YYYY-MM-DD HH:MM]
**Current Phase:** [e.g., Phase 1 - MVP Foundation]
**Active Spec:** [e.g., `specs/01-auth-and-teams.md`]
**TDD Stage:** [e.g., Red (Tests Written) / Green (Passing) / Refactored]

## 1. Summary of Changes
- Bullet points explaining what spec, tests, or production code was built, modified, or fixed.
- Include architectural decisions or trade-offs made during this session.

## 2. Test Suite & Verification Status
- **Unit Tests (`vitest`):** [e.g., 14/14 passed]
- **RLS / Integration Tests:** [e.g., 6/6 passed against local Supabase]
- **E2E Tests (`playwright`):** [e.g., 3/3 passed or Not yet implemented]
- **Typecheck & Lint:** [e.g., Passed (`tsc --noEmit` & `npm run lint` exit 0)]
- **Next Failing Test (if in Red phase):** [Specify test file & test case name, or "None"]

## 3. Modified & Created Files
- `specs/path/to/spec.md` - [Brief description]
- `tests/path/to/test.ts` - [Brief description]
- `src/path/to/file.tsx` - [Brief description]

## 4. Environment & Database Updates
- **New `.env` variables:** [List any added variables or "None"]
- **Database / RLS changes:** [List SQL migrations or RLS policies applied/required]

## 5. Known Issues & Untested Edge Cases
- List any unresolved bugs, technical debt, or Acceptance Criteria not yet covered.

## 6. Next Recommended Steps
1. [Immediate next SDD/TDD step based on active spec or BRIEF.md roadmap]
2. [Subsequent task]
```