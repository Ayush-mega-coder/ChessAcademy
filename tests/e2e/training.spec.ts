import { expect, test } from "@playwright/test";
import { clickMove } from "./helpers";

test("play the computer: the engine answers a move", async ({ page }) => {
  await page.goto("/play");
  await page.getByTestId("level-beginner").click();
  await page.getByTestId("play-start").click();
  await expect(page.getByTestId("engine-status")).not.toContainText("Loading", { timeout: 30_000 });
  await clickMove(page, "play", "e2", "e4");
  // After the engine replies it is White's move again.
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / w /, { timeout: 30_000 });
  await page.getByTestId("resign").click();
  await expect(page.getByTestId("game-result")).toContainText("You lost");
});

test("endgame drill: hanging the queen fails the drill", async ({ page }) => {
  await page.goto("/endgames/queen-mate");
  await expect(page.getByText("against full-strength Stockfish")).toBeVisible({ timeout: 30_000 });
  await clickMove(page, "endgame", "d1", "d4"); // Kxd4 is forced to be found by the engine
  await expect(page.getByTestId("drill-result")).toContainText("Not this time", { timeout: 30_000 });
});

test("puzzle rush: start a run and end it", async ({ page }) => {
  await page.goto("/puzzles/rush");
  await page.getByTestId("rush-start").click();
  await expect(page.getByTestId("rush-clock")).toHaveText(/[23]:\d\d/);
  await page.getByText("End run").click();
  await expect(page.getByTestId("rush-result")).toContainText("run over");
});

test("famous game: step through moves and guess the move", async ({ page }) => {
  await page.goto("/games/opera-game");
  await page.getByTestId("game-next").click();
  await expect(page.getByTestId("game-progress")).toHaveText("1/33");
  await page.getByTestId("guess-start").click();
  // Morphy's first move is 1.e4.
  await clickMove(page, "famous", "e2", "e4");
  await expect(page.getByTestId("guess-score")).toContainText("Found 1/");
});

test("home: today's puzzle is playable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("home-daily-container")).toBeVisible();
});
