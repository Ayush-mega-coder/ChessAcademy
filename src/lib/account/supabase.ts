import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// NEXT_PUBLIC_* values are inlined at build time, so they must be read literally.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when the site has been connected to a Supabase project. */
export const accountsEnabled = Boolean(URL && KEY);

let client: SupabaseClient | null = null;

/** Browser Supabase client (null when accounts aren't configured or on the server). */
export function supabase(): SupabaseClient | null {
  if (!accountsEnabled || typeof window === "undefined") return null;
  if (!client) {
    client = createClient(URL!, KEY!, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}

export interface ProfileRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  puzzle_rating: number;
  rush_best: number;
  games_played: number;
  games_won: number;
  current_streak: number;
  progress: unknown;
  created_at: string;
}

export interface GameRow {
  id: string;
  user_id: string;
  played_at: string;
  result: "win" | "draw" | "loss";
  user_color: "w" | "b";
  opponent: string;
  start_fen: string | null;
  pgn: string;
  move_count: number;
}

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export function validateUsername(name: string): string | null {
  if (!USERNAME_RE.test(name)) return "3–20 characters: lowercase letters, numbers and _ only.";
  return null;
}
