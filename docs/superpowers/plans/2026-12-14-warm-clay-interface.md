# Warm-Clay Interface Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give fakNoi a cohesive, minimal warm-clay appearance across its user-facing screens without changing product behavior.

**Architecture:** Extend the existing global CSS-variable/Tailwind styling and apply it to the current App Router surfaces and snippet components. Preserve the existing information architecture, interactions, and dark syntax-highlighted code.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, CSS variables, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-14-warm-clay-interface-design.md`

## Global Constraints

- Build on the existing Next.js, Tailwind, and CSS-variable setup.
- Retain existing actions and content, except for small clarity improvements to existing UI copy.
- Keep accessible labels, keyboard focus, and sufficient text/control contrast.
- Do not change data, permissions, routing, or snippet workflows.
- Do not add a new component library or decorative gradients, heavy shadows, or unnecessary UI chrome.

## Review Focus

- At narrow widths, page content and controls remain usable without horizontal overflow. **Test:** Playwright smoke coverage for landing and sign-in at mobile width; manually check protected surfaces at mobile width.
- Long titles, descriptions, and filenames do not collide with actions or become unreadable. **Test:** Manually check the dashboard and snippet viewer with long content.
- Conditional team and custom-expiration fields remain clearly labeled and grouped. **Test:** Manually check both conditional states in the create form.
- Team names and slug headings remain readable at narrow widths. **Test:** Manually inspect team creation and detail surfaces at mobile width.
- Code remains high-contrast against the warm interface. **Test:** Manually inspect a syntax-highlighted file in the protected and public viewers.
- Authentication, pending, and error/status feedback remains visible and semantic. **Test:** Keep existing Playwright sign-in assertions and manually inspect feedback states.

---

### Task 1: Establish Warm-Clay Foundations

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: Existing CSS variables and Tailwind theme mapping.
- Produces: Warm-clay background, foreground, border, muted, and primary-action tokens available to all app routes.

- [x] **Step 1: Read the installed Next.js guidance**

Read the relevant guide under `node_modules/next/dist/docs/` for the existing layout and styling APIs before changing UI code. Follow current version guidance and deprecation notices.

- [x] **Step 2: Define the warm-clay theme in `app/globals.css`**

Set warm oat/ivory page and surface colors, warm-charcoal foregrounds, restrained terracotta primary accents, and warm borders through the existing variables. Keep control boundaries and focus rings distinguishable at a minimum 3:1 contrast against adjoining surfaces.

- [x] **Step 3: Apply theme tokens in `app/layout.tsx`**

Apply the global background and foreground to the body while preserving existing font loading, metadata, and layout behavior.

- [x] **Step 4: Verify the shared foundation**

Run: `npm run typecheck && npm run lint -- app/layout.tsx`
Expected: both commands pass.

### Task 2: Refresh Entry, Auth, Dashboard, and Creation

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/auth/sign-in/page.tsx`
- Modify: `app/(protected)/dashboard/page.tsx`
- Modify: `app/(protected)/snippets/new/page.tsx`
- Modify: `src/components/snippets/snippet-editor.tsx`
- Modify: `src/components/snippets/file-editor.tsx`
- Create: `tests/e2e/warm-clay-ui.spec.ts`

**Interfaces:**
- Consumes: Warm-clay tokens from Task 1; existing auth, dashboard, and snippet actions.
- Produces: A coherent public entry and signed-in creation/discovery experience using existing routes and behavior.

- [x] **Step 1: Add a mobile public-screen smoke test**

In `tests/e2e/warm-clay-ui.spec.ts`, add a test that visits `/` and `/auth/sign-in` at a 375px viewport, verifies the main heading and sign-in controls remain visible, and asserts `document.documentElement.scrollWidth <= document.documentElement.clientWidth` on both pages.

- [x] **Step 2: Run the focused test to verify its baseline**

Run: `npm run test:e2e -- tests/e2e/warm-clay-ui.spec.ts`
Expected: the test passes before visual edits; if environment setup blocks it, record the exact blocker and continue with lint/typecheck and manual visual checks.

- [x] **Step 3: Restyle entry, authentication, and dashboard surfaces**

Use the shared palette and a clear type/spacing hierarchy. Make the dashboard empty state helpful without adding actions or changing its data flow. Preserve all sign-in options and status semantics.

- [x] **Step 4: Improve create-form scanning**

Group related metadata and file editing with restrained surfaces and consistent labels, fields, focus states, and actions. Preserve conditional team/expiration inputs and submission behavior.

- [x] **Step 5: Run focused checks**

Run: `npm run typecheck && npm run lint -- app/page.tsx app/auth/sign-in/page.tsx 'app/(protected)/dashboard/page.tsx' 'app/(protected)/snippets/new/page.tsx' src/components/snippets/snippet-editor.tsx src/components/snippets/file-editor.tsx tests/e2e/warm-clay-ui.spec.ts && npm run test:e2e -- tests/e2e/warm-clay-ui.spec.ts`
Expected: all checks pass; manually inspect dashboard and form at desktop and mobile widths, including team and custom-expiration states.

### Task 3: Refresh Snippet Reading and Sharing

**Files:**
- Modify: `src/components/snippets/snippet-viewer.tsx`
- Modify: `src/components/snippets/file-viewer.tsx`
- Modify: `src/components/snippets/version-switcher.tsx`
- Modify: `src/components/snippets/zip-download-button.tsx`
- Modify: `src/components/snippets/copy-button.tsx`
- Modify: `src/components/snippets/download-button.tsx`
- Modify: `app/(protected)/snippets/[slug]/page.tsx`
- Modify: `app/s/[slug]/page.tsx`
- Modify: `src/components/share/public-snippet.tsx`
- Modify: `src/components/share/password-unlock.tsx`

**Interfaces:**
- Consumes: Warm-clay tokens from Task 1; existing snippet/version/share payloads and actions.
- Produces: Consistent protected and public reading surfaces while retaining existing authorization and code rendering.

- [x] **Step 1: Restyle snippet metadata and controls**

Apply the warm minimal hierarchy to viewer headings, version selection, download/copy controls, and file headers. Keep Shiki’s dark code output unchanged and preserve horizontal scrolling for code.

- [x] **Step 2: Restyle public-share and password states**

Use the same page, surface, form, and feedback styling for public snippet metadata and password unlock. Preserve lock/unlock behavior and `role="alert"` feedback.

- [x] **Step 3: Run final validation and visual review**

Run: `npm run typecheck && npm run lint -- src/components/snippets/snippet-viewer.tsx src/components/snippets/file-viewer.tsx src/components/snippets/version-switcher.tsx src/components/snippets/zip-download-button.tsx src/components/snippets/copy-button.tsx src/components/snippets/download-button.tsx 'app/(protected)/snippets/[slug]/page.tsx' app/s/[slug]/page.tsx src/components/share/public-snippet.tsx src/components/share/password-unlock.tsx && npm test && npm run build`
Expected: all commands pass; manually inspect public/protected viewers at desktop and mobile widths, including long filenames and syntax-highlighted code.

### Task 4: Refresh Team and Edit Placeholder Surfaces

**Files:**
- Modify: `app/(protected)/teams/new/page.tsx`
- Modify: `app/(protected)/teams/[slug]/page.tsx`
- Modify: `app/(protected)/snippets/[slug]/edit/page.tsx`

**Interfaces:**
- Consumes: Warm-clay tokens from Task 1; existing team creation action and route parameters.
- Produces: Consistent styling for the remaining team and snippet-edit routes without changing their behavior or placeholder scope.

- [x] **Step 1: Restyle team creation**

Use the existing form hierarchy, field, focus, action, and status styles. Preserve `createTeam`, pending behavior, and the status message.

- [x] **Step 2: Restyle team detail and edit placeholder**

Apply the shared page width, spacing, heading scale, and warm foreground to the current team slug and edit-placeholder headings. Do not add capabilities or new route content.

- [x] **Step 3: Run focused checks and visual review**

Run: `npm run typecheck && npm run lint -- 'app/(protected)/teams/new/page.tsx' 'app/(protected)/teams/[slug]/page.tsx' 'app/(protected)/snippets/[slug]/edit/page.tsx' && npm test`
Expected: all checks pass; manually inspect team creation/detail and edit placeholder at desktop and mobile widths. Complete; focused checks, full lint/E2E/build, and visual inspection passed. Adjusted team-heading wrapping after mobile review.
