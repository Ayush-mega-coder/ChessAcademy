import { expect, test } from "@playwright/test";
import { Chess } from "chess.js";
import { caroKann } from "../../src/data/openings/caro-kann";
import { clickMove, dragMove, expectFen, trackErrors } from "./helpers";

test.describe("opening trainer", () => {
  test("learn mode: step, play the book move, reject a wrong one", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/openings/caro-kann");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Caro-Kann Defence");
    await page.getByTestId("next-move").click();
    await expect(page.getByTestId("lesson-progress")).toHaveText("1/4");
    await expect(page.getByTestId("lesson-comment")).toContainText("White occupies the centre");

    await clickMove(page, "opening", "c7", "c6");
    await expect(page.getByTestId("lesson-progress")).toHaveText("2/4");
    await clickMove(page, "opening", "e4", "e5"); // book is 2.d4
    await expect(page.getByTestId("lesson-feedback")).toContainText("The book continues with d4");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("lesson-progress")).toHaveText("4/4");
    await expect(page.getByTestId("lesson-list")).toContainText("studied");
    expect(errors).toEqual([]);
  });

  test("practice mode: opponent auto-plays, mistakes counted, completion saved", async ({ page }) => {
    await page.goto("/openings/caro-kann");
    await page.getByTestId("mode-practice").click();
    await expectFen(page, "opening", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b"); // 1.e4 auto-played
    await clickMove(page, "opening", "e7", "e5"); // not the book move
    await expect(page.getByTestId("mistakes")).toHaveText("1");
    await expectFen(page, "opening", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b"); // wrong move taken back
    await page.getByTestId("practice-hint").click();
    await dragMove(page, "opening", "c7", "c6");
    await expectFen(page, "opening", "rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR b");
    await clickMove(page, "opening", "d7", "d5");
    await expect(page.getByTestId("lesson-comment")).toContainText("Line complete with 1 mistake");
    await page.reload();
    await expect(page.getByTestId("lesson-list")).toContainText("practised (1 mistakes)");
  });

  test("full Classical main line can be practised to the end", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/openings/caro-kann");
    await page.getByTestId("lesson-list").getByRole("button", { name: /Classical Variation/ }).click();
    const lesson = caroKann.lessons.find((l) => l.id === "ck-classical")!;
    await page.getByTestId("mode-practice").click();
    const g = new Chess();
    for (const m of lesson.moves) {
      const mv = g.move(m.san);
      if (mv.color === "w") continue;
      await expectFen(page, "opening", mv.before.split(" ").slice(0, 2).join(" "));
      await clickMove(page, "opening", mv.from, mv.to);
    }
    await expect(page.getByTestId("lesson-comment")).toContainText("0 mistakes");
  });

  test("mistake lines are study-only and show checkmate", async ({ page }) => {
    await page.goto("/openings/caro-kann");
    await page.getByTestId("lesson-list").getByRole("button", { name: /Nd6# trap/ }).click();
    await expect(page.getByTestId("mode-practice")).toBeDisabled();
    for (let i = 0; i < 11; i++) await page.getByTestId("next-move").click();
    await expect(page.getByText("Checkmate — White wins")).toBeVisible();
  });

  test("sample courses load with board and lessons", async ({ page }) => {
    for (const slug of ["sicilian", "french", "italian", "queens-gambit", "london"]) {
      await page.goto(`/openings/${slug}`);
      await expect(page.getByText("Sample course")).toBeVisible();
      await expect(page.locator("#opening-square-e4")).toBeVisible();
      await expect(page.getByRole("heading", { name: "Common mistakes" })).toBeVisible();
    }
  });
});
