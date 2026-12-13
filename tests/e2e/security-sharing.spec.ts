import { test, expect } from "@playwright/test";

test("public share route does not expose cached content", async ({ page }) => {
  const response = await page.goto("/s/not-found");
  expect(response?.status()).toBe(200);
  expect(await response?.headerValue("cache-control")).toContain("no-store");
});
