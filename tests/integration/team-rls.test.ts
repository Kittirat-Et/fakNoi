import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync("supabase/schema.sql", "utf8");

describe("team RLS schema", () => {
  it("locks legacy team tables out of client roles", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8").toLowerCase();
    expect(schema).toContain("revoke all on table public.teams from anon, authenticated;");
    expect(schema).toContain("revoke all on table public.team_members from anon, authenticated;");
    expect(schema).toContain("revoke all on table public.team_invitations from anon, authenticated;");
  });

  it("enables RLS on every collaborative table", () => {
    for (const table of [
      "teams",
      "team_members",
      "team_invitations",
      "snippets",
      "snippet_versions",
      "snippet_files",
    ]) {
      expect(schema).toContain(`alter table public.${table} enable row level security`);
    }
  });

  it("defines owner, editor, and outsider helpers", () => {
    expect(schema).toContain("public.is_team_owner");
    expect(schema).toContain("public.is_team_editor");
    expect(schema).toContain("public.is_team_member");
  });

  it("allows the team owner bootstrap member row during team creation", () => {
    expect(schema).toContain("or exists (");
    expect(schema).toContain("team.owner_id = auth.uid()");
  });

  it("grants authenticated table access in the schema and a forward migration", () => {
    const migrationPath = "supabase/migrations/20261214000000_grant_authenticated_table_access.sql";
    const normalizeSql = (sql: string) => sql.toLowerCase().replace(/\s+/g, " ").trim();
    const schemaAccess = normalizeSql(schema);
    const expectedTableGrants = [
      "grant select, insert on table public.teams, public.snippets, public.snippet_versions, public.snippet_files to authenticated;",
      "grant select, insert, update on table public.team_members, public.team_invitations to authenticated;",
    ];

    expect(schemaAccess).toContain("grant usage on schema public to authenticated;");
    for (const grant of expectedTableGrants) {
      expect(schemaAccess).toContain(grant);
    }
    expect(existsSync(migrationPath)).toBe(true);

    if (existsSync(migrationPath)) {
      const migration = normalizeSql(readFileSync(migrationPath, "utf8"));
      expect(migration).toContain("grant usage on schema public to authenticated;");
      for (const grant of expectedTableGrants) {
        expect(migration).toContain(grant);
      }
    }
  });

  it("grants delete privileges for snippets, team_members, and team_invitations", () => {
    const migrationPath = "supabase/migrations/20261214010000_grant_delete_privileges.sql";
    const normalizeSql = (sql: string) => sql.toLowerCase().replace(/\s+/g, " ").trim();
    const expectedDeleteGrant =
      "grant delete on table public.snippets, public.team_members, public.team_invitations to authenticated;";

    expect(normalizeSql(schema)).toContain(expectedDeleteGrant);
    expect(existsSync(migrationPath)).toBe(true);
    if (existsSync(migrationPath)) {
      expect(normalizeSql(readFileSync(migrationPath, "utf8"))).toContain(expectedDeleteGrant);
    }
  });
});
