import { expect, it } from "vitest";
import { historyPgn, historyResult } from "@/lib/account/history";
import { parseGame } from "@/lib/analysis/pgn";
import { computerGamePgn } from "@/lib/chess/computerPgn";

const base = { result: "win", userColor: "b", userName: 'Ann "The [Rook]"', userElo: 900, engineName: "Stockfish (Master)", engineElo: "2500+", date: "2026-12-29" } as const;

it("a computer game can be analysed, with names, ratings and result", () => {
  const pgn = computerGamePgn({ ...base, startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", sans: ["f3", "e5", "g4", "Qh4#"] });
  const g = parseGame(pgn);
  expect(g.sans).toEqual(["f3", "e5", "g4", "Qh4#"]);
  expect(g.headers).toMatchObject({ White: "Stockfish (Master)", Black: "Ann The Rook", WhiteElo: "2500", BlackElo: "900", Result: "0-1" });
});

it("keeps a custom starting position", () => {
  const startFen = "8/8/8/4k3/8/8/8/3QK3 b - - 0 1";
  const g = parseGame(computerGamePgn({ ...base, startFen, sans: ["Kf5", "Qd4"] }));
  expect(g).toMatchObject({ startFen, sans: ["Kf5", "Qd4"] });
});

it("fills in names for games saved without them, and keeps the ones that are there", () => {
  const names = { white: "Ann", black: "Stockfish (Easy)", result: historyResult({ result: "loss", user_color: "w" }) };
  expect(parseGame(historyPgn({ pgn: "1. e4 e5 *" }, names)).headers).toMatchObject({ White: "Ann", Black: "Stockfish (Easy)", Result: "0-1" });
  expect(parseGame(historyPgn({ pgn: '[White "Bob"]\n[Black "Cy"]\n[Result "1-0"]\n\n1. e4 e5 1-0' }, names)).headers).toMatchObject({ White: "Bob", Black: "Cy", Result: "1-0" });
});
