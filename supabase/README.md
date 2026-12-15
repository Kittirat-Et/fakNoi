# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Public code migration

Before deploying, enable Supabase anonymous sign-in in every environment. The
application requires a real Supabase auth session to create code; it does not
use an ownerless write or expose the service-role key.

Apply the migrations in filename order. `20261214020000_public_code_access.sql`
publishes active private/team/password-protected records as public code while
preserving `owner_id`, code, file, version, and `expires_at` data. Expired
records remain hidden. Legacy team tables and records are retained but revoked
from `anon` and `authenticated` client access.
