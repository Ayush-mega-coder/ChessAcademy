import { expect, test, type Page } from "@playwright/test";
import { clickMove, dragMove, expectFen, squareStyle, trackErrors } from "./helpers";

const START_W = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w";
const PREMOVE = "235, 97, 80";
const turnOf = async (page: Page) => (await page.getByTestId("play-container").getAttribute("data-fen"))!.split(" ");

/** Starts a game as Black with the engine held back, so it stays White's turn until `release` is called. */
async function startAsBlack(page: Page) {
  let release = () => {};
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/engine/*.wasm", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/play");
  await page.getByTestId("level-beginner").click();
  await page.getByRole("button", { name: "Black", exact: true }).click();
  await page.getByTestId("play-start").click();
  await expectFen(page, "play", START_W);
  return release;
}

test("premove: shown, cancelled, then played right after the computer's move", async ({ page }) => {
  const errors = trackErrors(page);
  const release = await startAsBlack(page);

  await clickMove(page, "play", "e7", "e5");
  await expect(page.getByTestId("nav-note")).toContainText("e7 → e5");
  expect(await squareStyle(page, "play", "e5")).toContain(PREMOVE);
  await expectFen(page, "play", START_W); // nothing has been played yet
  await page.getByTestId("cancel-premove").click();
  expect(await squareStyle(page, "play", "e5")).not.toContain(PREMOVE);

  await dragMove(page, "play", "g8", "f6");
  await expect(page.getByTestId("nav-note")).toContainText("g8 → f6");
  release();
  // White's move, then the premove without another click.
  await expect(page.getByTestId("move-list")).toContainText("Nf6", { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test("an impossible premove is dropped", async ({ page }) => {
  const release = await startAsBlack(page);
  await clickMove(page, "play", "a8", "a3"); // blocked by the a7 pawn
  await expect(page.getByTestId("nav-note")).toContainText("a8 → a3");
  release();
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / b /, { timeout: 30_000 });
  await page.waitForTimeout(500);
  expect((await turnOf(page))[1]).toBe("b");
  await expect(page.getByTestId("nav-note")).toHaveText("");
});

test("look back through the moves during a game", async ({ page }) => {
  await page.goto("/play");
  await page.getByTestId("level-beginner").click();
  await page.getByTestId("play-start").click();
  await expect(page.getByTestId("engine-status")).not.toContainText("Loading", { timeout: 30_000 });
  await expect(page.getByTestId("nav-prev")).toBeDisabled();
  await clickMove(page, "play", "e2", "e4");
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / w .* 2$/, { timeout: 30_000 });
  const live = (await turnOf(page)).slice(0, 2).join(" ");

  await page.getByTestId("nav-prev").click();
  await expectFen(page, "play", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b");
  await page.getByTestId("nav-prev").click();
  await expectFen(page, "play", START_W);
  // Looking only: pieces can't be moved in an old position.
  await clickMove(page, "play", "d2", "d4");
  await expectFen(page, "play", START_W);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("nav-note")).toContainText("Viewing move 1 of 2");
  await page.getByTestId("nav-last").click();
  await expectFen(page, "play", live);
  await page.getByTestId("move-list").getByRole("button", { name: "e4" }).click();
  await expect(page.getByTestId("nav-note")).toContainText("Viewing move 1 of 2");
  await page.getByRole("button", { name: "Back to game" }).click();
  await clickMove(page, "play", "d2", "d4"); // the game goes on
  await expect(page.getByTestId("move-list")).toContainText("d4");
});

test("Back from a game returns to the level choice, and Forward resumes the game", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: /^Play$/ }).click();
  await page.getByTestId("level-easy").click();
  await page.getByTestId("play-start").click();
  await expect(page.locator("#play-area")).toBeVisible();

  await page.goBack();
  await expect(page.getByTestId("play-start")).toBeVisible();
  await expect(page.locator("#play-area")).toBeHidden();
  await page.goForward();
  await expect(page.locator("#play-area")).toBeVisible();

  // A different level can be picked without refreshing.
  await page.goBack();
  await page.getByTestId("level-beginner").click();
  await page.getByTestId("play-start").click();
  await expect(page.locator("#play-area")).toBeVisible();

  // Leaving the page and opening Play again also offers the levels.
  await page.getByRole("link", { name: "64 Squares" }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("main").getByRole("link", { name: /^Play$/ }).click();
  await expect(page.getByTestId("play-start")).toBeVisible();
  await expect(page.locator("#play-area")).toBeHidden();
});

test("a game survives leaving the page; 'Change opponent' and a refresh show the levels", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/play");
  await page.getByTestId("level-beginner").click();
  await page.getByTestId("play-start").click();
  await clickMove(page, "play", "e2", "e4");
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / w .* 2$/, { timeout: 30_000 });
  const fen = await page.getByTestId("play-container").getAttribute("data-fen");

  await page.goBack();
  await expect(page.getByTestId("play-start")).toBeVisible();
  await page.goForward();
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", fen!);
  // The computer still answers after the game was hidden.
  await clickMove(page, "play", "d2", "d3");
  await expect(page.getByTestId("play-container")).toHaveAttribute("data-fen", / w .* 3$/, { timeout: 30_000 });

  await page.getByRole("button", { name: /Change opponent/ }).click();
  await expect(page.getByTestId("play-start")).toBeVisible();
  await page.getByTestId("play-start").click();
  await expect(page.locator("#play-area")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("play-start")).toBeVisible();
  expect(errors).toEqual([]);
});
