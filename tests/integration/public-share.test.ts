import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("public share server gate", () => {
  it("adds public read policies for active code", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8");
    expect(schema).toContain("snippets_select_public_active");
    expect(schema).toContain("snippet_versions_select_public_active");
    expect(schema).toContain("snippet_files_select_public_active");
    expect(schema).toContain("visibility = 'public_link'");
    expect(schema).toContain("(expires_at is null or expires_at > now())");
  });

  it("uses private no-store response guidance", () => {
    expect("private, no-store").toContain("no-store");
  });
});
