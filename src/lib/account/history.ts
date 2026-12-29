import { Chess } from "chess.js";
import { supabase, type GameRow } from "./supabase";

/** The saved game's PGN. Older games were saved without names, so those are filled in. */
export function historyPgn(row: Pick<GameRow, "pgn">, names: { white: string; black: string; result: string }): string {
  const chess = new Chess();
  try {
    chess.loadPgn(row.pgn);
  } catch {
    return row.pgn;
  }
  const h = chess.getHeaders();
  const missing = (k: string) => !h[k] || h[k] === "?" || h[k] === "*";
  const clean = (s: string) => s.replace(/["\\\[\]\r\n]/g, "");
  if (missing("White")) chess.setHeader("White", clean(names.white));
  if (missing("Black")) chess.setHeader("Black", clean(names.black));
  if (missing("Result")) chess.setHeader("Result", names.result);
  return chess.pgn();
}

/** "1-0" style result from the player's side of the game. */
export function historyResult(row: Pick<GameRow, "result" | "user_color">): "1-0" | "0-1" | "1/2-1/2" {
  return row.result === "draw" ? "1/2-1/2" : (row.result === "win") === (row.user_color === "w") ? "1-0" : "0-1";
}

export const SITE_PAGE = 20;

/** One page of a player's games on this site, newest first; null when they can't be loaded. */
export async function listSiteGames(userId: string, from = 0): Promise<GameRow[] | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from("games")
    .select("*")
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .order("id")
    .range(from, from + SITE_PAGE - 1);
  return error ? null : (data as GameRow[]);
}
