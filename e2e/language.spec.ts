import { expect, test } from "@playwright/test";

test("language switcher is visible logged out, defaults to English and persists", async ({
  page,
}) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "en");

  const group = page.getByRole("group", { name: "Language" });
  await expect(group).toBeVisible();
  await expect(group.getByRole("button", { name: "English" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await group.getByRole("button", { name: "Українська" }).click();
  await expect(html).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("navigation", { name: "Головна навігація" })).toBeVisible();

  await page.reload();
  await expect(html).toHaveAttribute("lang", "uk");

  await page.goto("/login");
  await expect(html).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("group", { name: "Мова" })).toBeVisible();

  await page
    .getByRole("group", { name: "Мова" })
    .getByRole("button", { name: "English" })
    .click();
  await expect(html).toHaveAttribute("lang", "en");
});

test("switcher stays visible on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/library");
  await expect(page.getByRole("group", { name: "Language" })).toBeVisible();
});
