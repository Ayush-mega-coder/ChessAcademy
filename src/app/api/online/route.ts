import { adminClient, saveToHistory } from "@/lib/online/server";
import { cancelSeeks, listSeeks, pingSeek, seekHasLeft, startSeek } from "@/lib/online/matchServer";
import { getSeekTimeControl } from "@/lib/online/match";
import { applyAction, getTimeControl, newGameRow, rematchRow, type OnlineAction, type OnlineGameRow } from "@/lib/online/rules";

/**
 * Every change to a live game goes through here. The browser can only read `online_games`;
 * this route checks the player, the turn, the move (with chess.js) and the clock, then writes
 * with the server-only secret key. Supabase Realtime then pushes the new row to both boards.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = new Set<OnlineAction["type"]>(["join", "move", "resign", "offer-draw", "accept-draw", "decline-draw", "abort", "flag", "rematch"]);
const MAX_OPEN_GAMES = 10;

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

  // Who is looking for a game right now. Anyone may see this.
  if (action === "seeks") return Response.json({ seeks: await listSeeks(sb) });

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return error(401, "Please sign in to play online.");
  const gameId = String(body.gameId ?? "");
  // Speed matters here (the other player is waiting), so the sign-in and the game are looked up together.
  // getClaims checks the token's signature on this server when the project uses signing keys, and asks Supabase otherwise.
  const [{ data: auth }, found] = await Promise.all([
    sb.auth.getClaims(token),
    ACTIONS.has(action as OnlineAction["type"]) && UUID_RE.test(gameId) ? sb.from("online_games").select("*").eq("id", gameId).maybeSingle<OnlineGameRow>() : null,
  ]);
  const user = auth?.claims.sub ? { id: auth.claims.sub } : null;
  if (!user) return error(401, "Your sign-in has expired. Please sign in again.");

  // "Play online": finding an opponent.
  if (action === "seek") {
    const tc = getSeekTimeControl(String(body.timeControl ?? ""));
    if (!tc) return error(400, "Pick a time control.");
    const r = await startSeek(sb, user.id, tc, body.any === true);
    return "error" in r ? error(r.status, r.error) : Response.json(r);
  }
  if (action === "seek-ping") {
    if (!UUID_RE.test(gameId)) return error(400, "Bad game id.");
    const r = await pingSeek(sb, user.id, gameId);
    return "error" in r ? error(r.status, r.error) : Response.json(r);
  }
  if (action === "seek-cancel") {
    await cancelSeeks(sb, user.id);
    return Response.json({ game: null });
  }

  if (action === "create") {
    const tc = getTimeControl(String(body.timeControl ?? ""));
    if (!tc) return error(400, "Pick a time control.");
    const choice = String(body.color ?? "random");
    const color = choice === "w" || choice === "b" ? choice : Math.random() < 0.5 ? "w" : "b";

    const { count } = await sb
      .from("online_games")
      .select("id", { count: "exact", head: true })
      .eq("created_by", user.id)
      .in("status", ["waiting", "active"]);
    if ((count ?? 0) >= MAX_OPEN_GAMES) return error(429, `You already have ${MAX_OPEN_GAMES} open games. Finish or cancel one first.`);

    const { data, error: dbError } = await sb.from("online_games").insert(newGameRow(user.id, color, tc)).select("*").single<OnlineGameRow>();
    if (dbError || !data) return error(500, dbError?.code === "23503" ? "Your profile isn't set up yet — open your profile page once, then try again." : "Couldn't create the game.");
    return Response.json({ game: data });
  }

  if (!ACTIONS.has(action as OnlineAction["type"])) return error(400, "Unknown action.");
  if (!UUID_RE.test(gameId)) return error(400, "Bad game id.");

  const game = found?.data;
  if (!game) return error(404, "Game not found.");
  if (action === "join" && seekHasLeft(game, user.id)) return error(409, "That player has just left. Try another one.");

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
