import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("deployment route layout", () => {
  it("exposes the cleanup API under app/api", () => {
    expect(existsSync("app/api/cleanup-expired/route.ts")).toBe(true);
  });

  it("uses a resolvable cleanup helper import", () => {
    const source = readFileSync("app/api/cleanup-expired/route.ts", "utf8");
    expect(source).toContain('from "../../../src/lib/lifecycle/cleanup"');
  });

  it("does not leave the root page on the create-next-app scaffold", () => {
    const source = readFileSync("app/page.tsx", "utf8");
    expect(source).not.toContain("To get started");
  });
});
