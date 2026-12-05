import { adminClient, saveToHistory } from "@/lib/online/server";
import { applyAction, getTimeControl, newGameRow, rematchRow, type OnlineAction, type OnlineGameRow } from "@/lib/online/rules";

/**
 * Every change to a live game goes through here. The browser can only read `online_games`;
 * this route checks the player, the turn, the move (with chess.js) and the clock, then writes
 * with the server-only secret key. Supabase Realtime then pushes the new row to both boards.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = new Set<OnlineAction["type"]>(["join", "move", "resign", "offer-draw", "accept-draw", "decline-draw", "abort", "flag", "rematch"]);
const MAX_OPEN_GAMES = 10;

/** Turns a database error into a message that says what to fix. */
function dbProblem(e: { message?: string; code?: string } | null): string {
  const code = e?.code ?? "";
  const detail = `${e?.message ?? "unknown error"}${code ? ` (${code})` : ""}`;
  if (code === "42P01" || code === "PGRST205") return `The online_games table is missing — run supabase/migrations/0004_online_games.sql in Supabase. [${detail}]`;
  if (code === "42501") return `The database refused access — run supabase/migrations/0005_online_grants.sql in Supabase. [${detail}]`;
  return `Couldn't save the game: ${detail}`;
}

const error = (status: number, message: string) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return error(400, "Bad request.");
  }
  const action = String(body.action ?? "");

  // Lets the browser line its clock up with the server's.
  if (action === "time") return Response.json({ now: Date.now() });

  const sb = adminClient();
  if (!sb) return error(503, "Online play isn't set up on this site yet (SUPABASE_SECRET_KEY is missing).");

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return error(401, "Please sign in to play online.");
  const { data: auth } = await sb.auth.getUser(token);
  const user = auth?.user;
  if (!user) return error(401, "Your sign-in has expired. Please sign in again.");

  if (action === "create") {
    const tc = getTimeControl(String(body.timeControl ?? ""));
    if (!tc) return error(400, "Pick a time control.");
    const choice = String(body.color ?? "random");
    const color = choice === "w" || choice === "b" ? choice : Math.random() < 0.5 ? "w" : "b";

    const { count, error: countError } = await sb
      .from("online_games")
      .select("id", { count: "exact", head: true })
      .eq("created_by", user.id)
      .in("status", ["waiting", "active"]);
    if (countError) return error(500, dbProblem(countError));
    if ((count ?? 0) >= MAX_OPEN_GAMES) return error(429, `You already have ${MAX_OPEN_GAMES} open games. Finish or cancel one first.`);

    const { data, error: dbError } = await sb.from("online_games").insert(newGameRow(user.id, color, tc)).select("*").single<OnlineGameRow>();
    if (dbError || !data) return error(500, dbError?.code === "23503" ? "Your profile isn't set up yet — open your profile page once, then try again." : dbProblem(dbError));
    return Response.json({ game: data });
  }

  if (!ACTIONS.has(action as OnlineAction["type"])) return error(400, "Unknown action.");
  const gameId = String(body.gameId ?? "");
  if (!UUID_RE.test(gameId)) return error(400, "Bad game id.");

  const { data: game, error: loadError } = await sb.from("online_games").select("*").eq("id", gameId).maybeSingle<OnlineGameRow>();
  if (loadError) return error(500, dbProblem(loadError));
  if (!game) return error(404, "Game not found.");

  const act = (action === "move" ? { type: "move", ply: Number(body.ply), move: String(body.move ?? "") } : { type: action }) as OnlineAction;
  const now = Date.now();
  const outcome = applyAction(game, act, user.id, now);
  if (!outcome.ok) return error(outcome.status, outcome.error);
  if (!Object.keys(outcome.patch).length && !outcome.createRematch) return Response.json({ game });

  let patch: Partial<OnlineGameRow> = outcome.patch;
  if (outcome.createRematch) {
    const { data: rematch, error: rematchError } = await sb.from("online_games").insert(rematchRow(game, now)).select("id").single<{ id: string }>();
    if (rematchError || !rematch) return error(500, "Couldn't start the rematch.");
    patch = { ...patch, rematch_id: rematch.id };
  }

  // Only write if nobody changed the game since we read it.
  const { data: updated } = await sb
    .from("online_games")
    .update({ ...patch, version: game.version + 1 })
    .eq("id", game.id)
    .eq("version", game.version)
    .select("*")
    .maybeSingle<OnlineGameRow>();
  if (!updated) {
    if (outcome.createRematch && patch.rematch_id) await sb.from("online_games").delete().eq("id", patch.rematch_id);
    return error(409, "The game changed — please try again.");
  }

  if (outcome.finished) await saveToHistory(sb, updated);
  return Response.json({ game: updated });
}
