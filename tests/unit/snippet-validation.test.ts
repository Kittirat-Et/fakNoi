import { describe, expect, it } from "vitest";
import {
  createSnippetSchema,
  createVersionSchema,
  deleteSnippetSchema,
  passwordUnlockSchema,
} from "../../src/lib/validation/snippet";

const future = new Date(Date.now() + 86_400_000).toISOString();

describe("snippet validation", () => {
  it("requires teamId for team visibility", () => {
    const result = createSnippetSchema.safeParse({
      title: "Helper",
      teamId: null,
      visibility: "team",
      files: [{ filename: "helper.ts", content: "export {}" }],
    });
    expect(result.success).toBe(false);
  });

  it("accepts private snippet with a future expiration", () => {
    const result = createSnippetSchema.safeParse({
      title: "Helper",
      description: "A helper",
      teamId: null,
      visibility: "private",
      expiresAt: future,
      files: [{ filename: "src/helper.ts", content: "export {}" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects a past expiration", () => {
    const result = createSnippetSchema.safeParse({
      title: "Expired",
      teamId: null,
      visibility: "public_link",
      expiresAt: "2020-01-01T00:00:00Z",
      files: [{ filename: "index.txt", content: "hello" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects duplicate normalized filenames", () => {
    const result = createSnippetSchema.safeParse({
      title: "Duplicates",
      teamId: null,
      visibility: "private",
      files: [
        { filename: "src\\\\helper.ts", content: "one" },
        { filename: "src/helper.ts", content: "two" },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rejects oversized file sets", () => {
    const tooMany = Array.from({ length: 201 }, (_, index) => ({
      filename: `${index}.txt`,
      content: "x",
    }));
    expect(createVersionSchema.safeParse({
      snippetId: "00000000-0000-4000-8000-000000000001",
      files: tooMany,
    }).success).toBe(false);

    expect(createSnippetSchema.safeParse({
      title: "Large",
      teamId: null,
      visibility: "private",
      files: [{ filename: "large.txt", content: "x".repeat(1_048_577) }],
    }).success).toBe(false);
  });

  it("validates password unlock input", () => {
    expect(passwordUnlockSchema.safeParse({
      slug: "public-one",
      password: "",
    }).success).toBe(false);
  });

  it("validates delete snippet input", () => {
    expect(deleteSnippetSchema.safeParse({
      snippetId: "00000000-0000-4000-8000-000000000001",
    }).success).toBe(true);
    expect(deleteSnippetSchema.safeParse({
      snippetId: "not-a-uuid",
    }).success).toBe(false);
  });
});
