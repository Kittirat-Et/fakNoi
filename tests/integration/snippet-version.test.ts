import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  assertImmutableVersionMutation,
  nextVersionNumber,
} from "../../src/lib/snippets/service";

describe("immutable snippet versions", () => {
  it("calculates the next sequential version", () => {
    expect(nextVersionNumber([1, 2, 3])).toBe(4);
  });

  describe("schema concurrency", () => {
    it("serializes next-version allocation per snippet", () => {
      const schema = readFileSync("supabase/schema.sql", "utf8");
      expect(schema).toContain("pg_advisory_xact_lock(hashtextextended(p_snippet_id::text, 0))");
    });
  });

  it("rejects update and delete operations on existing snapshots", () => {
    expect(assertImmutableVersionMutation("insert")).toBe(true);
    expect(() => assertImmutableVersionMutation("update")).toThrow();
    expect(() => assertImmutableVersionMutation("delete")).toThrow();
  });
});
