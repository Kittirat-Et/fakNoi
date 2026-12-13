import { describe, expect, it } from "vitest";
import { assertShareAccess } from "../../src/lib/share/access";
import type { Snippet } from "../../src/types/database";

function snippet(overrides: Partial<Snippet>): Snippet {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    slug: "public-one",
    ownerId: "00000000-0000-4000-8000-000000000002",
    teamId: null,
    title: "Public",
    description: null,
    visibility: "public_link",
    passwordHash: null,
    expiresAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("share access", () => {
  it("allows unexpired public links", () => {
    expect(assertShareAccess(snippet({}), new Date())).toBe("public");
  });

  it("requires password for protected public links", () => {
    expect(assertShareAccess(
      snippet({ passwordHash: "stored-hash" }),
      new Date(),
    )).toBe("password");
  });

  it("rejects expired and non-public links", () => {
    expect(assertShareAccess(
      snippet({ expiresAt: new Date(Date.now() - 1000).toISOString() }),
      new Date(),
    )).toBe("expired");
    expect(assertShareAccess(
      snippet({ visibility: "private" }),
      new Date(),
    )).toBe("denied");
  });
});
