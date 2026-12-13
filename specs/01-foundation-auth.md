# Foundation and Authentication

## User Flow and Edge Cases

- An unauthenticated visitor can open sign-in and authenticate with GitHub or email.
- The callback establishes a cookie-based Supabase session.
- Protected routes redirect anonymous visitors to sign-in.
- Sign-out invalidates the session.
- Unauthenticated public share routes remain accessible only according to `public_link` visibility.

## Zod Data Contract

No action payload is required for sign-in or sign-out. OAuth callback state and email sign-in fields must be validated by Supabase and Next.js before session establishment.

## RLS and Security Rules

- Supabase Auth is the identity source.
- `@supabase/ssr` is required for browser and server clients.
- Protected server components and actions must verify `auth.getUser()`.
- Anonymous public metadata access must not expose private/team snippets or file contents.

## Acceptance Criteria

- **Given** an anonymous visitor, **when** they open a protected route, **then** they are redirected to sign-in.
- **Given** a valid sign-in callback, **when** Supabase creates a session, **then** the browser receives an authenticated SSR session.
- **Given** an authenticated user, **when** they sign out, **then** protected routes require sign-in again.

