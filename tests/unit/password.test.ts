import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../src/lib/share/password";

describe("password protection", () => {
  it("hashes and verifies a password", async () => {
    const hash = await hashPassword("correct-horse");
    expect(hash).not.toBe("correct-horse");
    await expect(verifyPassword("correct-horse", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("correct-horse");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });
});
