import { supabase } from "@/lib/account/supabase";

export interface SavedGame {
  id: string;
  created_at: string;
  headers: Record<string, string>;
  start_fen: string;
  moves: string;
}

const KEEP = ["White", "Black", "WhiteElo", "BlackElo", "Result", "Date", "Event", "ECO", "Termination"];

/** Only the PGN details worth keeping, each cut to a sane length. */
export function trimHeaders(headers: Record<string, string>): Record<string, string> {
  return Object.fromEntries(KEEP.filter((k) => headers[k]).map((k) => [k, String(headers[k]).slice(0, 120)]));
}

/** Saves a game for the signed-in player. A game they already saved counts as saved. */
export async function saveAnalysedGame(game: { startFen: string; sans: string[]; headers: Record<string, string> }): Promise<{ error: string | null }> {
  const sb = supabase();
  if (!sb) return { error: "Accounts are not set up yet." };
  const { error } = await sb.from("saved_games").insert({ headers: trimHeaders(game.headers), start_fen: game.startFen, moves: game.sans.join(" ") });
  if (!error || error.code === "23505") return { error: null };
  console.error("Couldn't save the game:", error.message);
  return { error: "The game couldn't be saved. Please try again later." };
}

/** The player's newest saved games, or null when they can't be loaded. */
export async function listSavedGames(): Promise<SavedGame[] | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb.from("saved_games").select("id, created_at, headers, start_fen, moves").order("created_at", { ascending: false }).limit(100);
  return error ? null : (data as SavedGame[]);
}

export async function deleteSavedGame(id: string): Promise<boolean> {
  const sb = supabase();
  if (!sb) return false;
  const { error } = await sb.from("saved_games").delete().eq("id", id);
  return !error;
}
