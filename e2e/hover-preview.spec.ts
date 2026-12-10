import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("hover preview rotates screenshots automatically", async ({ page }) => {
  await page.route("**/api/games?**", (route) =>
    route.fulfill({
      json: {
        results: Array.from({ length: 8 }, (_, i) => ({
          id: `igdb-${i}`,
          title: `Rotate ${i}`,
          developer: "Fixture Studio",
          year: 2020,
          genres: ["Indie"],
          description: "fixture",
          image: "/favicon.ico",
          screenshots: [1, 2, 3].map(
            (n) => `https://images.igdb.com/igdb/image/upload/t_screenshot_huge/s${n}.jpg`,
          ),
          modes: ["Single"],
          platforms: ["PC"],
        })),
        next: false,
      },
    }),
  );
  await page.route("**/api/steam/**", (route) => route.fulfill({ json: {} }));
  await page.goto("/library");
  await page.getByText("Rotate 2").first().hover();
  const counter = page.getByRole("tooltip").getByText(/^\d\/3$/);
  await expect(counter).toHaveText("1/3");
  await expect(counter).not.toHaveText("1/3", { timeout: 5000 });
});
