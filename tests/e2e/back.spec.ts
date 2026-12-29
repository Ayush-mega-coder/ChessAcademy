import { expect, test, type Page } from "@playwright/test";
import { clickMove } from "./helpers";

// Leaving a screen halfway and coming back must never need a page refresh.

const SCHOLAR = "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0";

/** Goes to another page through the site's own links, so the page left behind is kept in memory. */
async function leave(page: Page) {
  await page.getByRole("link", { name: "64 Squares" }).first().click();
  await expect(page).toHaveURL(/\/$/);
}

test("puzzle rush: Back returns to the mode choice, Forward resumes, another mode can be started", async ({ page }) => {
  await page.goto("/puzzles");
  await page.goto("/puzzles/rush");
  await page.getByTestId("rush-start").click();
  await expect(page.getByTestId("rush-clock")).toBeVisible();

  await page.goBack();
  await expect(page.getByTestId("rush-start")).toBeVisible();
  await expect(page.getByTestId("rush-clock")).toBeHidden();
  await page.goForward();
  await expect(page.getByTestId("rush-clock")).toBeVisible();

  await page.goBack();
  await page.getByTestId("rush-mode-survival").click();
  await page.getByTestId("rush-start").click();
  await expect(page.getByTestId("rush-clock")).toHaveText("∞");

  await page.getByRole("button", { name: "End run" }).click();
  await page.getByRole("button", { name: "Change mode" }).click();
  await expect(page.getByTestId("rush-start")).toBeVisible();
  await page.getByTestId("rush-start").click();
  await expect(page.getByTestId("rush-clock")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("rush-start")).toBeVisible();
});

test("puzzle: leaving during the opponent's reply doesn't freeze the board", async ({ page }) => {
  await page.goto("/puzzles?level=Advanced");
  await expect(page.locator("h2").first()).toHaveText("Philidor's Legacy");
  await clickMove(page, "puzzle", "d5", "g8");
  // Before the reply is played (450 ms or so).
  await page.evaluate(() => document.querySelector<HTMLElement>('header a[href="/"]')!.click());
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page.getByTestId("puzzle-container")).toHaveAttribute("data-fen", / w /);
  await clickMove(page, "puzzle", "h6", "f7");
  await expect(page.getByTestId("puzzle-feedback")).toContainText("solved");
});

test("play: the hint button works again after leaving during a hint", async ({ page }) => {
  await page.goto("/play");
  await page.getByTestId("play-start").click();
  await expect(page.getByTestId("play-hint")).toBeEnabled({ timeout: 30_000 });
  // Hint and leave in the same moment, before the engine can answer.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('[data-testid="play-hint"]')!.click();
    document.querySelector<HTMLElement>('header a[href="/"]')!.click();
  });
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page.getByTestId("play-hint")).toHaveText("Hint");
  await expect(page.getByTestId("play-hint")).toBeEnabled({ timeout: 30_000 });
  await clickMove(page, "play", "e2", "e4");
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / w .* 2$/, { timeout: 30_000 });
});

test("analysis: leaving during a report lets you start it again", async ({ page }) => {
  await page.goto("/board");
  await page.getByTestId("tab-pgn").click();
  await page.fill("#pgn", SCHOLAR);
  await page.getByTestId("load-pgn").click();
  await page.getByRole("radio", { name: "Deep" }).click();
  await expect(page.getByTestId("start-review")).toBeEnabled({ timeout: 30_000 });
  await page.getByTestId("start-review").click();
  await expect(page.getByText(/Analysing move/)).toBeVisible();
  await leave(page);
  await page.goBack();
  await expect(page.getByTestId("start-review")).toBeEnabled({ timeout: 30_000 });
});

test("player report: leaving during a report lets you start it again", async ({ page }) => {
  const moves = "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 1-0";
  const pgn = `[White "tester"]\n[Black "other"]\n[Result "1-0"]\n\n${moves}`;
  const json = (body: unknown) => ({ json: body, headers: { "access-control-allow-origin": "*" } });
  await page.route("https://api.chess.com/**", (route) =>
    route.fulfill(
      route.request().url().endsWith("/archives")
        ? json({ archives: ["https://api.chess.com/pub/player/tester/games/2026/12"] })
        : json({ games: [{ url: "https://chess.com/g/1", pgn, rules: "chess", time_class: "blitz", end_time: 1798500000, white: { username: "tester", rating: 900, result: "win" }, black: { username: "other", rating: 900, result: "resigned" } }] }),
    ),
  );
  await page.goto("/report");
  await page.getByTestId("report-username").fill("tester");
  await page.getByRole("button", { name: "Standard" }).click();
  await expect(page.getByTestId("report-start")).toBeEnabled({ timeout: 30_000 });
  await page.getByTestId("report-start").click();
  await expect(page.getByText(/Analysing game 1/)).toBeVisible();
  await leave(page);
  await page.goBack();
  await expect(page.getByTestId("report-start")).toBeEnabled({ timeout: 30_000 });
});

test("puzzles: a learning-path link opens its own level after another one was used", async ({ page }) => {
  await page.goto("/learn");
  await page.locator('a[href="/puzzles?level=Beginner"]').first().click();
  await expect(page.getByTestId("level-Beginner")).toHaveClass(/bg-azure-500 /);
  await page.goBack();
  await page.locator('a[href="/puzzles?level=Advanced"]').first().click();
  await expect(page.getByTestId("level-Advanced")).toHaveClass(/bg-azure-500 /);
});

test("report: the homepage button chooses 20 games after the page was opened before", async ({ page }) => {
  await page.goto("/report");
  await expect(page.getByTestId("report-start")).toContainText("10 games", { timeout: 30_000 });
  await leave(page);
  await page.getByTestId("home-report").click();
  await expect(page.getByTestId("report-start")).toContainText("20 games", { timeout: 30_000 });
});
