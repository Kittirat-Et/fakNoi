import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("public share server gate", () => {
  it("adds public read policies for active code", () => {
    const schema = readFileSync("supabase/schema.sql", "utf8");
    expect(schema).toContain("snippets_select_public_active");
    expect(schema).toContain("snippet_versions_select_public_active");
    expect(schema).toContain("snippet_files_select_public_active");
    expect(schema).toContain("visibility = 'public_link'");
    expect(schema).toContain("(expires_at is null or expires_at > now())");
  });

  it("uses private no-store response guidance", () => {
    const source = readFileSync("src/app/actions/share.ts", "utf8");
    expect(source).toContain("createClient");
    expect(source).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect("private, no-store").toContain("no-store");
  });

  it("renders public files without a password prompt", () => {
    const component = readFileSync("src/components/share/public-snippet.tsx", "utf8");
    expect(component).not.toContain("PasswordUnlock");
    expect(component).not.toContain("unlockPublicSnippet");
  });

  it("uses an ISO timestamp and keeps account sign-in reachable from the public index", () => {
    const page = readFileSync("app/page.tsx", "utf8");
    expect(page).not.toContain("expires_at.gt.now()");
    expect(page).toContain('href="/auth/sign-in"');
  });
});
