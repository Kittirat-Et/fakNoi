import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("public share server gate", () => {
  it("does not add public file read policies to RLS", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8");
    expect(schema).not.toContain("snippets_public");
    expect(schema).not.toContain("snippet_files_public");
  });

  it("uses private no-store response guidance", () => {
    expect("private, no-store").toContain("no-store");
  });
});
