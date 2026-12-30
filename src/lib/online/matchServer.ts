import type { SupabaseClient } from "@supabase/supabase-js";
import { applyAction, describeTimeControl, newGameRow, type OnlineGameRow, type TimeControl } from "./rules";
import { SEEK, SEEK_ANY, SEEK_MARKS, SEEK_TTL_MS, candidates, isFresh, isSeek, type Looking, type OpenSeek } from "./match";

/** Server-only: the queue behind "Play online". Every step only writes if the row is still as it was read. */

type Result = { game: OnlineGameRow | null } | { error: string; status: number };

async function freshSeeks(sb: SupabaseClient): Promise<OnlineGameRow[]> {
  const { data } = await sb
    .from("online_games")
    .select("*")
    .eq("status", "waiting")
    .in("end_reason", SEEK_MARKS)
    .gt("updated_at", new Date(Date.now() - SEEK_TTL_MS).toISOString())
    .order("created_at", { ascending: true })
    .limit(30);
  return (data as OnlineGameRow[] | null) ?? [];
}

/** Everyone looking for a game right now (shown to all visitors). */
export async function listSeeks(sb: SupabaseClient): Promise<OpenSeek[]> {
  const seeks = await freshSeeks(sb);
  if (!seeks.length) return [];
  const ids = seeks.map((s) => s.created_by);
  const cols = "id, username, display_name, avatar_url";
  const withElo = await sb.from("profiles").select(`${cols}, elo`).in("id", ids);
  const rows = (withElo.error ? (await sb.from("profiles").select(cols).in("id", ids)).data : withElo.data) as
    | { id: string; username: string; display_name: string | null; avatar_url: string | null; elo?: number | null }[]
    | null;
  return seeks.map((s) => {
    const p = rows?.find((r) => r.id === s.created_by);
    return {
      id: s.id,
      userId: s.created_by,
      name: p ? p.display_name || p.username : "Player",
      avatarUrl: p?.avatar_url ?? null,
      elo: p?.elo ?? null,
      timeControl: describeTimeControl(s),
    };
  });
}

async function join(sb: SupabaseClient, seek: OnlineGameRow, userId: string): Promise<OnlineGameRow | null> {
  const outcome = applyAction(seek, { type: "join" }, userId, Date.now());
  if (!outcome.ok) return null;
  const { data } = await sb
    .from("online_games")
    .update({ ...outcome.patch, version: seek.version + 1 })
    .eq("id", seek.id)
    .eq("version", seek.version)
    .eq("status", "waiting")
    .select("*")
    .maybeSingle<OnlineGameRow>();
  return data ?? null;
}

async function joinFirst(sb: SupabaseClient, list: OnlineGameRow[], userId: string): Promise<OnlineGameRow | null> {
  for (const seek of list.slice(0, 5)) {
    const game = await join(sb, seek, userId);
    if (game) return game;
  }
  return null;
}

async function insertSeek(sb: SupabaseClient, userId: string, clock: Pick<OnlineGameRow, "initial_ms" | "increment_ms">, any: boolean): Promise<Result> {
  const base = newGameRow(userId, Math.random() < 0.5 ? "w" : "b", { minutes: null, increment: 0 } as TimeControl);
  const { data, error } = await sb
    .from("online_games")
    .insert({ ...base, initial_ms: clock.initial_ms, increment_ms: clock.increment_ms, end_reason: any ? SEEK_ANY : SEEK })
    .select("*")
    .single<OnlineGameRow>();
  if (error || !data) {
    return { status: 500, error: error?.code === "23503" ? "Your profile isn't set up yet — open your profile page once, then try again." : "Couldn't start the search. Please try again." };
  }
  return { game: data };
}

/** Removes my place(s) in the queue. Games that have started are never touched. */
export async function cancelSeeks(sb: SupabaseClient, userId: string) {
  await sb.from("online_games").delete().eq("created_by", userId).eq("status", "waiting").in("end_reason", SEEK_MARKS);
}

/** Joins a waiting player if one suits, otherwise adds me to the queue. */
export async function startSeek(sb: SupabaseClient, userId: string, tc: TimeControl, any: boolean): Promise<Result> {
  await cancelSeeks(sb, userId);
  // Tidy up after people who left.
  await sb.from("online_games").delete().eq("status", "waiting").in("end_reason", SEEK_MARKS).lt("updated_at", new Date(Date.now() - 10 * 60_000).toISOString());
  const clock = { initial_ms: tc.minutes! * 60_000, increment_ms: tc.increment * 1000 };
  const me: Looking = { ...clock, any, since: null };
  const open = (await freshSeeks(sb)).filter((s) => s.created_by !== userId);
  const game = await joinFirst(sb, candidates(me, open), userId);
  return game ? { game } : insertSeek(sb, userId, clock, any);
}

/**
 * "I'm still here." Returns my game: still waiting, or started if somebody joined. Also looks for a suitable player again,
 * which is how two people who started searching at the same moment find each other.
 * `game: null` means my place is gone (for example after the computer slept) and the browser should search again.
 */
export async function pingSeek(sb: SupabaseClient, userId: string, gameId: string): Promise<Result> {
  const load = async () => (await sb.from("online_games").select("*").eq("id", gameId).maybeSingle<OnlineGameRow>()).data ?? null;
  const mine = await load();
  if (!mine || (mine.white_id !== userId && mine.black_id !== userId)) return { game: null };
  if (!isSeek(mine)) return { game: mine };

  await sb.from("online_games").update({ updated_at: new Date().toISOString() }).eq("id", mine.id).eq("status", "waiting");
  const any = mine.end_reason === SEEK_ANY;
  const me: Looking = { initial_ms: mine.initial_ms, increment_ms: mine.increment_ms, any, since: mine.created_at };
  const list = candidates(me, (await freshSeeks(sb)).filter((s) => s.created_by !== userId));
  if (!list.length) return { game: await load() };

  // Leave my own place first, so nobody can join it while I join theirs.
  const { data: left } = await sb.from("online_games").delete().eq("id", mine.id).eq("status", "waiting").select("*").maybeSingle<OnlineGameRow>();
  if (!left) return { game: await load() }; // somebody was quicker and joined me
  const game = await joinFirst(sb, list, userId);
  return game ? { game } : insertSeek(sb, userId, mine, any);
}

/** Someone picked this player from the list, but they've closed the site. */
export const seekHasLeft = (g: OnlineGameRow, userId: string) => isSeek(g) && g.created_by !== userId && !isFresh(g, Date.now());
