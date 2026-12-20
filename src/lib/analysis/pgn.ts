import { Chess } from "chess.js";
import { START_FEN } from "@/lib/chess/moves";

export interface ParsedGame {
  startFen: string;
  sans: string[];
  headers: Record<string, string>;
}

/** Splits a file that may hold several games into one PGN string per game. */
export function splitPgn(text: string): string[] {
  const clean = text.replace(/\r\n?/g, "\n").replace(/^﻿/, "").trim();
  if (!clean) return [];
  const parts = clean.split(/\n\s*\n(?=\s*\[Event\s)/);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Parses one game. Throws with a readable message on bad input. */
export function parseGame(pgn: string): ParsedGame {
  const g = new Chess();
  g.loadPgn(pgn.trim());
  const headers = g.getHeaders() as Record<string, string>;
  const startFen = headers.SetUp === "1" && headers.FEN ? headers.FEN : START_FEN;
  return { startFen, sans: g.history(), headers };
}

/** "Magnus (2850) vs Hikaru (2800) · 1-0" style label for pickers. */
export function describeGame(headers: Record<string, string>, fallback = "Game"): string {
  const w = headers.White && headers.White !== "?" ? headers.White : "White";
  const b = headers.Black && headers.Black !== "?" ? headers.Black : "Black";
  const result = headers.Result && headers.Result !== "*" ? ` · ${headers.Result}` : "";
  const date = headers.Date && !headers.Date.startsWith("?") ? ` · ${headers.Date.replace(/\./g, "-")}` : "";
  if (!headers.White && !headers.Black) return fallback;
  return `${w} vs ${b}${result}${date}`;
}

export interface OnlineGame {
  pgn: string;
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  result: string;
  date: Date | null;
  speed: string;
  url?: string;
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (res.status === 404) throw new Error("Player not found.");
  if (res.status === 429) throw new Error("Too many requests — wait a minute and try again.");
  if (!res.ok) throw new Error(`Request failed (${res.status}).`);
  return res.json() as Promise<T>;
}

interface ChessComGame {
  pgn?: string;
  url?: string;
  end_time?: number;
  time_class?: string;
  rules?: string;
  white: { username: string; rating?: number; result: string };
  black: { username: string; rating?: number; result: string };
}

const chessComResult = (g: ChessComGame) =>
  g.white.result === "win" ? "1-0" : g.black.result === "win" ? "0-1" : "½-½";

/** Recent games from the Chess.com public API (newest first). */
export async function fetchChessComGames(username: string, max = 20): Promise<OnlineGame[]> {
  const user = encodeURIComponent(username.trim().toLowerCase());
  const { archives } = await getJson<{ archives: string[] }>(`https://api.chess.com/pub/player/${user}/games/archives`);
  const out: OnlineGame[] = [];
  for (const url of [...archives].reverse().slice(0, 3)) {
    const { games } = await getJson<{ games: ChessComGame[] }>(url);
    for (const g of [...games].reverse()) {
      if (!g.pgn || (g.rules && g.rules !== "chess")) continue;
      out.push({
        pgn: g.pgn,
        white: g.white.username,
        black: g.black.username,
        whiteRating: g.white.rating,
        blackRating: g.black.rating,
        result: chessComResult(g),
        date: g.end_time ? new Date(g.end_time * 1000) : null,
        speed: g.time_class ?? "",
        url: g.url,
      });
      if (out.length >= max) return out;
    }
  }
  return out;
}

interface LichessGame {
  id: string;
  pgn?: string;
  speed?: string;
  variant?: string;
  createdAt?: number;
  winner?: "white" | "black";
  players: {
    white: { user?: { name: string }; rating?: number; aiLevel?: number };
    black: { user?: { name: string }; rating?: number; aiLevel?: number };
  };
}

const lichessName = (p: LichessGame["players"]["white"]) => p.user?.name ?? (p.aiLevel ? `Stockfish level ${p.aiLevel}` : "Anonymous");

/** Recent games from the Lichess API (newest first). */
export async function fetchLichessGames(username: string, max = 20, opts: { clocks?: boolean; opening?: boolean } = {}): Promise<OnlineGame[]> {
  const user = encodeURIComponent(username.trim());
  const params = `max=${max}&pgnInJson=true&clocks=${opts.clocks ? "true" : "false"}&evals=false&opening=${opts.opening ? "true" : "false"}`;
  const res = await fetch(`https://lichess.org/api/games/user/${user}?${params}`, {
    headers: { Accept: "application/x-ndjson" },
  });
  if (res.status === 404) throw new Error("Player not found.");
  if (res.status === 429) throw new Error("Too many requests — wait a minute and try again.");
  if (!res.ok) throw new Error(`Request failed (${res.status}).`);
  const text = await res.text();
  return text
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as LichessGame)
    .filter((g) => g.pgn && (!g.variant || g.variant === "standard"))
    .map((g) => ({
      pgn: g.pgn!,
      white: lichessName(g.players.white),
      black: lichessName(g.players.black),
      whiteRating: g.players.white.rating,
      blackRating: g.players.black.rating,
      result: g.winner === "white" ? "1-0" : g.winner === "black" ? "0-1" : "½-½",
      date: g.createdAt ? new Date(g.createdAt) : null,
      speed: g.speed ?? "",
      url: `https://lichess.org/${g.id}`,
    }));
}
