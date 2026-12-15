import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { assertSnippetMutationAllowed } from "../../src/lib/snippets/service";

describe("snippet action authorization", () => {
  it("allows owners only to mutate", () => {
    expect(assertSnippetMutationAllowed("owner")).toBe(true);
    expect(assertSnippetMutationAllowed("editor")).toBe(false);
  });

  describe("snippet action payload safety", () => {
    it("does not return password hashes to the client", () => {
      const source = readFileSync("src/app/actions/snippets.ts", "utf8");
      expect(source).not.toContain("passwordHash: snippet.password_hash");
    });

    it("creates code with fixed public, ownerless-team, passwordless values", () => {
      const source = readFileSync("src/app/actions/snippets.ts", "utf8");
      expect(source).toContain('p_team_id: null');
      expect(source).toContain('p_visibility: "public_link"');
      expect(source).toContain("p_password_hash: null");
    });
  });

  it("denies viewer mutation", () => {
    expect(assertSnippetMutationAllowed("viewer")).toBe(false);
  });

  it("denies mutation without a role", () => {
    expect(assertSnippetMutationAllowed(null)).toBe(false);
  });
});
