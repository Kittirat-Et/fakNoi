import { describe, expect, it } from "vitest";
import { assertSnippetMutationAllowed } from "../../src/lib/snippets/service";

describe("snippet action authorization", () => {
  it("allows owners and editors to mutate", () => {
    expect(assertSnippetMutationAllowed("owner")).toBe(true);
    expect(assertSnippetMutationAllowed("editor")).toBe(true);
  });

  it("denies viewer mutation", () => {
    expect(assertSnippetMutationAllowed("viewer")).toBe(false);
  });

  it("denies mutation without a role", () => {
    expect(assertSnippetMutationAllowed(null)).toBe(false);
  });
});
