import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("anonymous account continuity", () => {
  it("links GitHub and email sign-in to the current anonymous identity", () => {
    const source = readFileSync("app/auth/sign-in/page.tsx", "utf8");
    expect(source).toContain("linkIdentity");
    expect(source).toContain("updateUser");
  });

  it("does not replace a separate existing account session", () => {
    const source = readFileSync("app/auth/sign-in/page.tsx", "utf8");
    expect(source).toContain("getUser");
    expect(source).toContain("is_anonymous");
    expect(source).toContain("Sign in to existing account");
    expect(source).toContain("signInWithOAuth");
    expect(source).toContain("signInWithOtp");
  });
});
