import { expect, test } from "@playwright/test";

test("public code and sign-in remain usable at mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Public code" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "New code" })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
  ).toBe(true);

  await page.goto("/auth/sign-in");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
  ).toBe(true);
});
