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
    await page.getByTestId("tab-fen").click();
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
    await page.getByTestId("tab-pgn").click();
    await page.fill("#pgn", "1. e4 Nf6 2. e5 d5");
    await page.getByTestId("load-pgn").click();
    await clickMove(page, "analysis", "e5", "d6"); // en passant
    await expectFen(page, "analysis", "rnbqkb1r/ppp1pppp/3P1n2/8/8/8/PPPP1PPP/RNBQKBNR b");
    await page.getByTestId("tab-fen").click();
    await page.fill("#fen", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    await page.getByTestId("load-fen").click();
    await clickMove(page, "analysis", "e1", "g1");
    await expectFen(page, "analysis", "r3k2r/8/8/8/8/8/8/R4RK1 b");
  });

  test("loads PGN, detects checkmate, rejects bad input, flips", async ({ page }) => {
    await page.goto("/board");
    await page.getByTestId("tab-pgn").click();
    await page.fill("#pgn", "1. f3 e5 2. g4 Qh4#");
    await page.getByTestId("load-pgn").click();
    await expect(page.getByTestId("status")).toHaveText("Checkmate — Black wins");
    const king = await squareStyle(page, "analysis", "e1");
    expect(king).toContain("255, 70, 90"); // check highlight on the mated king

    await page.getByTestId("tab-fen").click();
    await page.fill("#fen", "this is not a fen");
    await page.getByTestId("load-fen").click();
    await expect(page.getByText(/Invalid FEN/)).toBeVisible();

    const a8 = await square(page, "analysis", "a8").boundingBox();
    await page.getByTestId("flip").click();
    await expect.poll(async () => (await square(page, "analysis", "a8").boundingBox())!.y).toBeGreaterThan(a8!.y);
  });
});

test.describe("game report", () => {
  test("imports a PGN, runs Stockfish over it and labels the moves", async ({ page }) => {
    test.setTimeout(180_000);
    const errors = trackErrors(page);
    await page.goto("/board");
    await page.getByTestId("tab-pgn").click();
    await page.fill(
      "#pgn",
      '[White "Hopeful"]\n[Black "Trapper"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1',
    );
    await page.getByTestId("load-pgn").click();
    await expect(page.getByTestId("status")).toHaveText("Checkmate — Black wins");

    await page.getByRole("radio", { name: /Fast/ }).click();
    await page.getByTestId("start-review").click();
    await expect(page.getByTestId("report")).toBeVisible({ timeout: 150_000 });

    // Opening moves are book, White's knight grab is punished, Black's mate is best.
    const labels = await page.locator("[data-testid=move-list] [data-class]").evaluateAll((els) => els.map((e) => e.getAttribute("data-class")));
    expect(labels).toHaveLength(14);
    expect(labels.slice(0, 4)).toEqual(["book", "book", "book", "book"]);
    expect(labels.slice(6).filter((l) => l === "blunder" || l === "mistake").length).toBeGreaterThan(0);
    expect(labels[13]).toBe("best");
    const whiteAcc = Number(await page.getByTestId("accuracy-w").textContent());
    const blackAcc = Number(await page.getByTestId("accuracy-b").textContent());
    expect(blackAcc).toBeGreaterThan(whiteAcc);

    // Jump to the first White mistake: coach text, badge on the board and a retry.
    await page.getByRole("button", { name: "Next White mistake →" }).click();
    await expect(page.getByTestId("coach")).toBeVisible();
    await expect(page.locator("[data-testid^=badge-]")).toHaveCount(1);
    await page.getByTestId("retry").click();
    await expect(page.getByTestId("retry-panel")).toBeVisible();
    await page.getByRole("button", { name: "Show answer" }).click();
    await expect(page.getByTestId("retry-panel")).toContainText("Answer:");
    expect(errors).toEqual([]);
  });

  test("live engine shows lines for the current position", async ({ page }) => {
    await page.goto("/board");
    await expect(page.getByTestId("engine-depth")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("engine-lines").locator("button")).toHaveCount(3);
  });
});
