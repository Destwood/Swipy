import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("movies tab shows labelled static sample data", async ({ page }) => {
  await page.goto("/movies");
  await expect(page.getByRole("heading", { name: "Movies" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Sample data");
  await expect(page.getByText("Blade Runner 2049")).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Library sections" }).getByRole("link", { name: "Movies" }),
  ).toHaveAttribute("aria-current", "page");
});

test("custom entries are added, persisted locally and removed", async ({ page }) => {
  await page.goto("/custom");
  await page.getByLabel("Title").fill("Tetris");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("Tetris")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Tetris")).toBeVisible();
  await page.getByRole("button", { name: "Remove Tetris" }).click();
  await expect(page.getByText("Tetris")).toHaveCount(0);
});

test("tier list places an item and keeps it after reload", async ({ page }) => {
  await page.route("**/api/games/by-ids**", (route) => route.fulfill({ json: { results: [] } }));
  await page.goto("/tiers");
  await page.getByRole("button", { name: "Parasite" }).click();
  await page.getByRole("button", { name: "Place in tier S" }).click();
  await expect(page.getByTestId("tier-S").getByRole("button", { name: "Parasite" })).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("tier-S").getByRole("button", { name: "Parasite" })).toBeVisible();
  await expect(page.getByTestId("tier-unranked").getByRole("button", { name: "Parasite" })).toHaveCount(0);
});
