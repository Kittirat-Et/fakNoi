import { describe, expect, it } from "vitest";
import { ttlExpiration } from "../../src/lib/lifecycle/cleanup";

describe("cleanup integration contract", () => {
  it("uses one server timestamp for cleanup selection", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(ttlExpiration("1h", now)!.toISOString())
      .toBe("2026-12-13T13:00:00.000Z");
  });
});
