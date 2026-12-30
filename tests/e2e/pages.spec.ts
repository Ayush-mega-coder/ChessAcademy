import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const ROUTES = [
  "/",
  "/puzzles",
  "/puzzles/daily",
  "/openings",
  "/openings/caro-kann",
  "/openings/sicilian",
  "/openings/french",
  "/openings/italian",
  "/openings/queens-gambit",
  "/openings/london",
  "/learn",
  "/dashboard",
  "/board",
  "/puzzles/themes",
  "/puzzles/themes/fork",
  "/puzzles/rush",
  "/play",
  "/play/online",
  "/play/friend",
  "/endgames",
  "/endgames/lucena",
  "/games",
  "/games/opera-game",
  "/openings/ruy-lopez",
  "/openings/nimzo-indian",
  "/games/anands-immortal",
  "/articles",
  "/articles/stop-blundering-pieces",
  "/login",
  "/leaderboard",
  "/settings",
];

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} ${vp.width}px`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    for (const route of ROUTES) {
      test(`${route} renders without errors or horizontal overflow`, async ({ page }) => {
        const errors = trackErrors(page);
        // Engine pages keep a Web Worker download open, so "networkidle" never settles there.
        const usesEngine = route.startsWith("/endgames/") || route === "/play";
        const res = await page.goto(route, { waitUntil: usesEngine ? "load" : "networkidle" });
        expect(res?.status()).toBe(200);
        await expect(page.locator("h1").first()).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, "page should not scroll horizontally").toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });
    }
  });
}

test("homepage has the hero, CTAs and all sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Improve Your Chess, One Move at a Time/);
  await expect(page.getByRole("main").getByRole("link", { name: /^Play$/ })).toHaveAttribute("href", "/play");
  await expect(page.getByRole("main").getByRole("link", { name: /^Tactics$/ })).toHaveAttribute("href", "/puzzles/themes");
  await expect(page.getByText("Your next move starts here")).toHaveCount(0);
  for (const text of ["Explore", "Famous games", "Learning paths"]) {
    await expect(page.getByText(text, { exact: true }).first()).toBeVisible();
  }
  for (const text of ["Popular openings", "Your progress"]) {
    await expect(page.getByText(text, { exact: true })).toHaveCount(0);
  }
  // Today's puzzle replaces the free-play hero board.
  await expect(page.getByTestId("home-daily-container")).toBeVisible();
});

test("unknown routes show the 404 page", async ({ page }) => {
  for (const path of ["/openings/nope", "/openings/another-missing-course", "/no-such-page"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
  }
  await expect(page.getByText("This square is empty")).toBeVisible();
});

test("mobile navigation menu opens", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.getByRole("banner").getByRole("link", { name: "Openings", exact: true }).click();
  await expect(page).toHaveURL(/\/openings$/);
});
