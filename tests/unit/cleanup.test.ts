import { describe, expect, it } from "vitest";
import { ttlExpiration, isExpired } from "../../src/lib/lifecycle/cleanup";

describe("snippet lifecycle", () => {
  it.each([
    ["1h", 3_600_000],
    ["24h", 86_400_000],
    ["7d", 604_800_000],
  ])("creates a %s TTL", (preset, milliseconds) => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(ttlExpiration(preset as "1h" | "24h" | "7d", now)!.getTime())
      .toBe(now.getTime() + milliseconds);
  });

  it("rejects past custom timestamps", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(ttlExpiration("2026-12-13T11:59:59Z", now)).toBeNull();
  });

  it("accepts future custom timestamps", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(ttlExpiration("2026-12-13T13:00:00Z", now)?.toISOString())
      .toBe("2026-12-13T13:00:00.000Z");
  });

  it("selects expired snippets", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(isExpired("2026-12-13T11:59:59Z", now)).toBe(true);
    expect(isExpired("2026-12-13T12:00:01Z", now)).toBe(false);
  });
});
