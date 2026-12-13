import { describe, expect, it } from "vitest";
import { detectLanguage } from "../../src/lib/snippets/language";

describe("language detection", () => {
  it.each([
    ["src/app/page.ts", "typescript"],
    ["src/app/page.tsx", "tsx"],
    ["script.js", "javascript"],
    ["main.py", "python"],
    ["config.json", "json"],
  ])("detects %s as %s", (filename, language) => {
    expect(detectLanguage(filename)).toBe(language);
  });

  it("falls back to plain text for unknown extensions", () => {
    expect(detectLanguage("README.unknown")).toBe("text");
  });
});
