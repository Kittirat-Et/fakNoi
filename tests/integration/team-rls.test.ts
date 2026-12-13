import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync("supabase/schema.sql", "utf8");

describe("team RLS schema", () => {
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
});
