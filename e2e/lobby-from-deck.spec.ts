import { expect, test } from "@playwright/test";

const SESSION_ID = "11111111-1111-1111-1111-111111111111";
const MEMBER_ID = "22222222-2222-2222-2222-222222222222";

test.use({ storageState: { cookies: [], origins: [] } });

test("Lobby chip on the swipe screen stays in the lobby of a started session", async ({ page }) => {
  const session = {
    id: SESSION_ID,
    code: "SWPY-ABCD",
    deck_id: "d1",
    deck_name: "Deck",
    status: "swiping",
    match_rule: "all",
    created_at: new Date().toISOString(),
  };
  const member = {
    id: MEMBER_ID,
    session_id: SESSION_ID,
    display_name: "Host",
    is_host: true,
    status: "swiping",
    guest_token: "token",
    created_at: new Date().toISOString(),
  };
  await page.route("**/rest/v1/**", (route) => {
    const request = route.request();
    if (request.method() !== "GET") return route.fulfill({ status: 204, body: "" });
    const table = new URL(request.url()).pathname.split("/").pop();
    const single = (request.headers()["accept"] ?? "").includes("pgrst.object");
    const rows =
      table === "sessions"
        ? [session]
        : table === "session_members"
          ? [member]
          : table === "session_games"
            ? Array.from({ length: 4 }, (_, i) => ({ game_id: `igdb-${1000 + i}`, position: i }))
            : [];
    return route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(single ? (rows[0] ?? null) : rows),
    });
  });
  await page.route("**/api/games/by-ids**", (route) => {
    const ids = (new URL(route.request().url()).searchParams.get("ids") ?? "").split(",").filter(Boolean);
    return route.fulfill({
      json: {
        results: ids.map((id) => ({
          id: `igdb-${id}`,
          title: `Game ${id}`,
          developer: "Fixture Studio",
          year: 2020,
          genres: ["Indie"],
          description: "fixture",
          image: "/favicon.ico",
          modes: ["Single"],
          platforms: ["PC"],
        })),
      },
    });
  });
  await page.route("**/api/steam/**", (route) => route.fulfill({ json: {} }));
  await page.addInitScript(
    ({ sessionId, memberId }) => {
      sessionStorage.setItem(
        "swipy.activeSession",
        JSON.stringify({
          sessionId,
          memberId,
          code: "SWPY-ABCD",
          deckId: "d1",
          isHost: true,
          displayName: "Host",
          guestToken: "token",
        }),
      );
      localStorage.setItem(
        "swipy.membershipsByCode",
        JSON.stringify({
          "SWPY-ABCD": { sessionId, memberId, guestToken: "token", displayName: "Host", isHost: true },
        }),
      );
    },
    { sessionId: SESSION_ID, memberId: MEMBER_ID },
  );
  await page.goto("/session/deck");
  await page.getByRole("link", { name: "Lobby" }).click();
  await expect(page).toHaveURL(/\/session\/lobby\/SWPY-ABCD/);
  await expect(page.getByRole("link", { name: "Back to swiping" })).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(page).toHaveURL(/\/session\/lobby\/SWPY-ABCD/);
  await page.getByRole("link", { name: "Back to swiping" }).click();
  await expect(page).toHaveURL(/\/session\/deck/);
});
