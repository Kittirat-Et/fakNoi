# Public Sharing and Security

## User Flow and Edge Cases

- A public link shows metadata to an authorized visitor.
- Password-protected links require server action verification before files are returned.
- Expired links deny every read, copy, and export path.
- Changing visibility to private/team revokes public access.
- Password failures do not reveal whether a slug exists.

## Zod Data Contract

Use `passwordUnlockSchema` from `SPEC.md`.

Additional requirements:

- Password minimum 8 characters at creation
- Unlock password maximum 128 characters
- Slug 1-32 URL-safe characters
- `expiresAt` must be in the future

## RLS and Security Rules

- Public file content is never queried directly from client code.
- Server actions validate public visibility and expiration before file reads.
- Password hashes are never exposed to clients.
- Protected responses use `Cache-Control: private, no-store`.
- Service role access is limited to trusted server contexts.

## Acceptance Criteria

- **Given** an unprotected public link, **when** unexpired, **then** authorized metadata and files are returned.
- **Given** a password-protected link, **when** unlocked with the correct password, **then** files are returned.
- **Given** an incorrect password, **when** submitted, **then** no file content is returned.
- **Given** an expired link, **when** accessed, **then** no metadata or file payload is returned.
- **Given** a visibility change away from public_link, **when** the old URL is used, **then** access is denied.

