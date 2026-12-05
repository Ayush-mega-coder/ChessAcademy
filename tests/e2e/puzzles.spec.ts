import { expect, test, type Page } from "@playwright/test";
import { Chess } from "chess.js";
import { PUZZLES } from "../../src/data/puzzles";
import { DAILY_BANK, dailyPuzzle } from "../../src/lib/puzzles/daily";
import { playNotation } from "../../src/lib/chess/moves";
import { clickMove, dragMove, expectFen, squareStyle, trackErrors } from "./helpers";

async function playSolution(page: Page, puzzleId: string, useDrag = false) {
  const p = (PUZZLES.find((x) => x.id === puzzleId) ?? DAILY_BANK.find((x) => x.id === puzzleId))!;
  const g = new Chess(p.fen);
  for (let i = 0; i < p.solution.length; i++) {
    const m = playNotation(g, p.solution[i])!;
    if (i % 2 === 1) continue; // opponent reply is auto-played
    await expectFen(page, "puzzle", m.before.split(" ").slice(0, 2).join(" "));
    if (useDrag) await dragMove(page, "puzzle", m.from, m.to);
    else await clickMove(page, "puzzle", m.from, m.to);
    if (m.promotion) await page.getByTestId(`promote-${m.promotion}`).click();
  }
}

test.describe("puzzle trainer", () => {
  test("wrong move, hint, solve, explanation, persistence", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/puzzles");
    await expect(page.locator("h2").first()).toHaveText("The Open Back Rank");

    await clickMove(page, "puzzle", "d1", "d7");
    await expect(page.getByTestId("puzzle-feedback")).toContainText("Not the best move");
    await expectFen(page, "puzzle", "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w"); // reverted

    await page.getByTestId("hint").click();
    await expect.poll(() => squareStyle(page, "puzzle", "d1")).toContain("242, 201, 76");

    await clickMove(page, "puzzle", "d1", "d8");
    await expect(page.getByTestId("terminal-state")).toContainText("Checkmate");
    await expect(page.getByTestId("explanation")).toContainText("back-rank mate");
    await expect(page.getByTestId("puzzle-result")).toContainText("1169"); // hint + mistake = loss vs 600

    await page.reload();
    await expect(page.getByTestId("nav-streak")).toHaveText("1");
    await expect(page.locator("h2").first()).not.toHaveText("The Open Back Rank"); // moves on to first unsolved
    expect(errors).toEqual([]);
  });

  test("multi-move puzzle by drag with auto-played reply, then next", async ({ page }) => {
    await page.goto("/puzzles?level=Advanced");
    await expect(page.locator("h2").first()).toHaveText("Philidor's Legacy");
    await playSolution(page, "p015", true);
    await expect(page.getByTestId("puzzle-feedback")).toContainText("solved");
    await expect(page.getByTestId("puzzle-result")).toContainText("+");
    await page.getByTestId("next").click();
    await expect(page.locator("h2").first()).toHaveText("Anastasia's Mate");
  });

  test("show solution animates to the end and restart resets", async ({ page }) => {
    await page.goto("/puzzles?level=Advanced");
    await page.getByTestId("reveal").click();
    await expect(page.getByTestId("puzzle-result")).toContainText("Solution revealed");
    await expect(page.getByTestId("terminal-state")).toContainText("Checkmate", { timeout: 5000 });
    await page.getByTestId("restart").first().click();
    await expectFen(page, "puzzle", "r4r1k/6pp/7N/3Q4/8/8/5PPP/6K1 w");
  });

  test("black-to-move puzzle is shown from Black's side", async ({ page }) => {
    await page.goto("/puzzles?level=Beginner");
    await page.getByRole("button", { name: /Fool's Revenge/ }).click();
    const h1 = (await page.locator("#puzzle-square-h1").boundingBox())!;
    const h8 = (await page.locator("#puzzle-square-h8").boundingBox())!;
    expect(h1.y).toBeLessThan(h8.y);
    await playSolution(page, "p007");
    await expect(page.getByTestId("terminal-state")).toContainText("Black wins");
  });

  test("daily puzzle can be solved and is marked complete", async ({ page }) => {
    await page.goto("/puzzles/daily");
    const today = await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });
    const p = dailyPuzzle(today);
    await expect(page.locator("h2").first()).toHaveText(p.title);
    await playSolution(page, p.id);
    await expect(page.getByTestId("daily-complete")).toBeVisible();
    await page.goto("/dashboard");
    await expect(page.getByText("✓ Completed today")).toBeVisible();
    await expect(page.locator('[data-unlocked="true"]')).toHaveCount(await page.locator('[data-unlocked="true"]').count());
    expect(await page.locator('[data-unlocked="true"]').count()).toBeGreaterThanOrEqual(2); // first solve + daily devotee
  });
});
