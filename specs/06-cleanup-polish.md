# Cleanup and UI Polish

## User Flow and Edge Cases

- A snippet author chooses 1 hour, 24 hours, 7 days, or a custom future timestamp.
- Expired snippets become inaccessible immediately.
- A scheduled server job cleans expired records according to retention policy.
- On Vercel Hobby, cleanup runs once daily through a GET-compatible cron route.
- Loading, empty, error, expired, and unauthorized states are responsive and accessible.

## Zod Data Contract

Expiration input must be a valid ISO datetime in the future.

TTL helper behavior:

- 1 hour = now + 3600 seconds
- 24 hours = now + 86400 seconds
- 7 days = now + 604800 seconds

## RLS and Security Rules

- Cleanup must run in a trusted server context.
- Cleanup must not expose content or credentials.
- Password unlock and invitation routes must be rate limited.

## Acceptance Criteria

- **Given** a preset TTL, **when** creation completes, **then** `expiresAt` equals the corresponding future timestamp.
- **Given** a past custom timestamp, **when** submitted, **then** validation rejects it.
- **Given** expired records, **when** the cleanup job runs, **then** expired payloads are removed or anonymized according to retention.
- **Given** the Vercel Hobby deployment, **when** the scheduled cleanup runs, **then** its daily GET request is accepted by the protected cleanup route.
- **Given** an expired or unauthorized link, **when** visited, **then** the UI shows a safe generic state.
