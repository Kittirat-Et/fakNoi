import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migrationPath =
  "supabase/migrations/20261214020000_public_code_access.sql";

describe("public code RLS migration", () => {
  it("exists and publicizes active private/team records without changing content or expiration", () => {
    expect(existsSync(migrationPath)).toBe(true);
    if (!existsSync(migrationPath)) return;

    const migration = readFileSync(migrationPath, "utf8").toLowerCase();
    expect(migration).toContain("update public.snippets");
    expect(migration).toContain("where expires_at is null or expires_at > now()");
    expect(migration).toContain("visibility = 'public_link'");
    expect(migration).toContain("password_hash = null");
  });

  it("allows public reads only for active code and retains owner-only writes", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8").toLowerCase();
    expect(schema).toContain("snippets_select_public_active");
    expect(schema).toContain("snippet_versions_select_public_active");
    expect(schema).toContain("snippet_files_select_public_active");
    expect(schema).toContain("owner_id = auth.uid()");
    expect(schema).toContain("created_by = auth.uid()");
  });

  it("revokes archived team tables and helpers from client roles", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8").toLowerCase();
    expect(schema).toContain("revoke all on table public.teams from anon, authenticated;");
    expect(schema).toContain("revoke all on table public.team_members from anon, authenticated;");
    expect(schema).toContain("revoke all on table public.team_invitations from anon, authenticated;");
    expect(schema).toContain("revoke execute on function public.create_team(text, text) from anon, authenticated;");
  });
});
