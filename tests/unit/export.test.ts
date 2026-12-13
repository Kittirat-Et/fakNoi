import { describe, expect, it } from "vitest";
import { buildSafeZipName, buildZipEntries } from "../../src/lib/export/zip";

describe("snippet exports", () => {
  it("builds a safe versioned ZIP name", () => {
    expect(buildSafeZipName("My / Cool Snippet", 2)).toBe("my-cool-snippet-v2.zip");
  });

  it("preserves nested folder paths", () => {
    expect(buildZipEntries([
      { filename: "src/utils/helper.ts", content: "export {}" },
      { filename: "README.md", content: "hello" },
    ])).toEqual([
      ["src/utils/helper.ts", "export {}"],
      ["README.md", "hello"],
    ]);
  });
});
