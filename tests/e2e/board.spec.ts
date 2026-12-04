import { expect, test } from "@playwright/test";
import { clickMove, dragMove, expectFen, square, squareStyle, trackErrors } from "./helpers";

test.describe("analysis board", () => {
  test("click-to-move, drag-and-drop, illegal moves, undo, restart", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/board");
    await clickMove(page, "analysis", "e2", "e4");
    await expectFen(page, "analysis", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b");

    await dragMove(page, "analysis", "c7", "c6");
    await expectFen(page, "analysis", "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w");

    // Illegal: queen through own pawn; pawn moving three squares
    await clickMove(page, "analysis", "d1", "d4");
    await dragMove(page, "analysis", "d2", "d5");
    await expectFen(page, "analysis", "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w");
    // Black can't move when it's White's turn
    await clickMove(page, "analysis", "d7", "d5");
    await expectFen(page, "analysis", "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w");

    await expect(page.getByTestId("move-list")).toContainText("c6");
    await page.getByTestId("undo").click();
    await expectFen(page, "analysis", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b");
    await page.getByTestId("restart").click();
    await expectFen(page, "analysis", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w");
    expect(errors).toEqual([]);
  });

  test("shows legal destinations for the selected piece", async ({ page }) => {
    await page.goto("/board");
    await square(page, "analysis", "g1").click();
    const styled = (sq: string) => squareStyle(page, "analysis", sq);
    await expect.poll(() => styled("f3")).toContain("radial-gradient");
    expect(await styled("h3")).toContain("radial-gradient");
    expect(await styled("e2")).not.toContain("radial-gradient");
  });

  test("promotion offers a piece choice (underpromotion works)", async ({ page }) => {
    await page.goto("/board");
    await page.fill("#fen", "8/1P4k1/8/8/8/8/6K1/8 w - - 0 1");
    await page.getByTestId("load-fen").click();
    await dragMove(page, "analysis", "b7", "b8");
    await page.getByTestId("promote-n").click();
    await expectFen(page, "analysis", "1N6/6k1/8/8/8/8/6K1/8 b");
    await page.getByTestId("undo").click();
    await clickMove(page, "analysis", "b7", "b8");
    await page.getByTestId("promote-q").click();
    await expectFen(page, "analysis", "1Q6/6k1/8/8/8/8/6K1/8 b");
  });

  test("castling and en passant are handled by chess.js", async ({ page }) => {
    await page.goto("/board");
    await page.fill("#pgn", "1. e4 Nf6 2. e5 d5");
    await page.getByTestId("load-pgn").click();
    await clickMove(page, "analysis", "e5", "d6"); // en passant
    await expectFen(page, "analysis", "rnbqkb1r/ppp1pppp/3P1n2/8/8/8/PPPP1PPP/RNBQKBNR b");
    await page.fill("#fen", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    await page.getByTestId("load-fen").click();
    await clickMove(page, "analysis", "e1", "g1");
    await expectFen(page, "analysis", "r3k2r/8/8/8/8/8/8/R4RK1 b");
  });

  test("loads PGN, detects checkmate, rejects bad input, flips", async ({ page }) => {
    await page.goto("/board");
    await page.fill("#pgn", "1. f3 e5 2. g4 Qh4#");
    await page.getByTestId("load-pgn").click();
    await expect(page.getByTestId("status")).toHaveText("Checkmate — Black wins");
    const king = await squareStyle(page, "analysis", "e1");
    expect(king).toContain("255, 70, 90"); // check highlight on the mated king

    await page.fill("#fen", "this is not a fen");
    await page.getByTestId("load-fen").click();
    await expect(page.getByText(/Invalid FEN/)).toBeVisible();

    const a8 = await square(page, "analysis", "a8").boundingBox();
    await page.getByTestId("flip").click();
    await expect.poll(async () => (await square(page, "analysis", "a8").boundingBox())!.y).toBeGreaterThan(a8!.y);
  });
});
