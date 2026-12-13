import { describe, expect, it } from "vitest";
import { filenameSchema, normalizeFilename } from "../../src/lib/validation/filename";

describe("filename validation", () => {
  it("normalizes backslashes and duplicate slashes", () => {
    expect(normalizeFilename("src\\\\utils//helper.js")).toBe("src/utils/helper.js");
  });

  it("rejects absolute paths", () => {
    expect(filenameSchema.safeParse("/src/index.ts").success).toBe(false);
  });

  it("rejects parent traversal", () => {
    expect(filenameSchema.safeParse("src/../secret.ts").success).toBe(false);
  });

  it("rejects backslash traversal and duplicate slashes", () => {
    expect(filenameSchema.safeParse("src\\\\..\\\\secret.ts").success).toBe(false);
    expect(filenameSchema.safeParse("src//secret.ts").success).toBe(false);
  });

  it("rejects null bytes and oversized names", () => {
    expect(filenameSchema.safeParse("src/secret\u0000.ts").success).toBe(false);
    expect(filenameSchema.safeParse("a".repeat(256)).success).toBe(false);
  });

  it("accepts a folder-like text filename", () => {
    expect(filenameSchema.safeParse("src/utils/helper.js").success).toBe(true);
  });
});
