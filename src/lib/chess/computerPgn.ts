import { Chess } from "chess.js";

interface ComputerGame {
  startFen: string;
  sans: string[];
  result: "win" | "draw" | "loss";
  userColor: "w" | "b";
  userName: string;
  userElo?: number;
  engineName: string;
  /** As shown to players, e.g. "~1300" or "2500+". */
  engineElo: string;
  /** YYYY-MM-DD */
  date: string;
}

/** PGN of a finished game against the computer, with the names and ratings its report uses. */
export function computerGamePgn(g: ComputerGame): string {
  const chess = new Chess(g.startFen);
  for (const san of g.sans) chess.move(san);
  const user = { name: g.userName, elo: g.userElo ? String(g.userElo) : "" };
  const engine = { name: g.engineName, elo: g.engineElo.replace(/\D/g, "") };
  const [white, black] = g.userColor === "w" ? [user, engine] : [engine, user];
  // Quotes and backslashes would break the PGN header.
  const clean = (s: string) => s.replace(/["\\\[\]\r\n]/g, "").trim() || "Player";
  chess.setHeader("Event", "64 Squares game");
  chess.setHeader("Site", "64 Squares");
  chess.setHeader("Date", g.date.replaceAll("-", "."));
  chess.setHeader("White", clean(white.name));
  chess.setHeader("Black", clean(black.name));
  chess.setHeader("Result", g.result === "draw" ? "1/2-1/2" : (g.result === "win") === (g.userColor === "w") ? "1-0" : "0-1");
  if (white.elo) chess.setHeader("WhiteElo", white.elo);
  if (black.elo) chess.setHeader("BlackElo", black.elo);
  return chess.pgn();
}
