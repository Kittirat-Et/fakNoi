import { describe, expect, it } from "vitest";
import {
  createSnippetSchema,
  createVersionSchema,
  deleteSnippetSchema,
} from "../../src/lib/validation/snippet";

const future = new Date(Date.now() + 86_400_000).toISOString();

describe("snippet validation", () => {
  it("accepts a public code payload without legacy privacy fields", () => {
    const result = createSnippetSchema.safeParse({
      title: "Helper",
      description: "A public helper",
      expiresAt: future,
      files: [{ filename: "helper.ts", content: "export {}" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects a past expiration", () => {
    const result = createSnippetSchema.safeParse({
      title: "Expired",
      expiresAt: "2020-01-01T00:00:00Z",
      files: [{ filename: "index.txt", content: "hello" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects duplicate normalized filenames", () => {
    const result = createSnippetSchema.safeParse({
      title: "Duplicates",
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
      files: [{ filename: "large.txt", content: "x".repeat(1_048_577) }],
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
