import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { gamePgn, type Color, type OnlineGameRow } from "./rules";

/**
 * Server-only Supabase client. Uses the secret key, which bypasses row-level security,
 * so it must never be imported from a client component.
 */
let admin: SupabaseClient | null = null;

export function adminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!admin) admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

interface NameRow {
  id: string;
  username: string;
  display_name: string | null;
}

/** Adds the finished game to both players' game history (the `games` table shown on profiles). */
export async function saveToHistory(sb: SupabaseClient, game: OnlineGameRow) {
  if (game.status !== "finished" || !game.result || !game.white_id || !game.black_id) return;
  const { data } = await sb.from("profiles").select("id, username, display_name").in("id", [game.white_id, game.black_id]);
  const rows = (data as NameRow[] | null) ?? [];
  const nameOf = (id: string) => {
    const p = rows.find((r) => r.id === id);
    return p ? p.display_name || p.username : "Opponent";
  };
  const names = { w: nameOf(game.white_id), b: nameOf(game.black_id) };
  const pgn = gamePgn(game, names).slice(0, 20000);
  const resultFor = (c: Color) => (game.result === "1/2-1/2" ? "draw" : (game.result === "1-0") === (c === "w") ? "win" : "loss");
  const entry = (userId: string, color: Color) => ({
    user_id: userId,
    result: resultFor(color),
    user_color: color,
    opponent: `${color === "w" ? names.b : names.w} (online)`.slice(0, 60),
    start_fen: game.start_fen,
    pgn,
    move_count: game.moves.length,
  });
  await sb.from("games").insert([entry(game.white_id, "w"), entry(game.black_id, "b")]);
}
