import { createHash } from "node:crypto";
import { adminClient } from "@/lib/online/server";
import { ANALYSIS_NEEDS_SIGN_IN } from "@/lib/features";
import { validateLine } from "@/lib/chess/moves";
import { cleanAnalysis } from "@/lib/stats/analysis";

/** Counts a finished game report for the /admin dashboard. One count per player and game; guests share one count per game. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return new Response(null, { status: 503 });
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  let userId: string | null = null;
  if (token) {
    const { data } = await sb.auth.getUser(token);
    if (!data?.user) return new Response(null, { status: 401 });
    userId = data.user.id;
  } else if (ANALYSIS_NEEDS_SIGN_IN) {
    return new Response(null, { status: 401 });
  }

  const game = cleanAnalysis(await request.json().catch(() => null));
  if (!game) return new Response(null, { status: 400 });
  const game_hash = createHash("sha256").update(`${game.startFen}|${game.moves.join(" ")}`).digest("hex");
  const table = sb.from("game_analyses");
  let error: { message: string } | null;
  if (userId) {
    ({ error } = await table.upsert({ user_id: userId, game_hash }, { onConflict: "user_id,game_hash", ignoreDuplicates: true }));
  } else {
    // Anyone can call this without an account, so count only real, legal games.
    if (!validateLine(game.startFen, game.moves).ok) return new Response(null, { status: 400 });
    const seen = await table.select("id").is("user_id", null).eq("game_hash", game_hash).limit(1);
    if (seen.error) error = seen.error;
    else if (seen.data.length) return new Response(null, { status: 204 });
    else ({ error } = await sb.from("game_analyses").insert({ user_id: null, game_hash }));
  }
  if (error) {
    console.error("Couldn't count an analysed game:", error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
