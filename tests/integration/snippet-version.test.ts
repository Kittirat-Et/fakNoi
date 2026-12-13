import { describe, expect, it } from "vitest";
import {
  assertImmutableVersionMutation,
  nextVersionNumber,
} from "../../src/lib/snippets/service";

describe("immutable snippet versions", () => {
  it("calculates the next sequential version", () => {
    expect(nextVersionNumber([1, 2, 3])).toBe(4);
  });

  it("rejects update and delete operations on existing snapshots", () => {
    expect(assertImmutableVersionMutation("insert")).toBe(true);
    expect(() => assertImmutableVersionMutation("update")).toThrow();
    expect(() => assertImmutableVersionMutation("delete")).toThrow();
  });
});
