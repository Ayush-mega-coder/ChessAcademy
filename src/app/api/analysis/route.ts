import { createHash } from "node:crypto";
import { adminClient } from "@/lib/online/server";
import { cleanAnalysis } from "@/lib/stats/analysis";

/** Counts a finished game report for the /admin dashboard. Signed-in players only; one count per player and game. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return new Response(null, { status: 503 });
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return new Response(null, { status: 401 });
  const { data } = await sb.auth.getUser(token);
  if (!data?.user) return new Response(null, { status: 401 });

  const game = cleanAnalysis(await request.json().catch(() => null));
  if (!game) return new Response(null, { status: 400 });
  const game_hash = createHash("sha256").update(`${game.startFen}|${game.moves.join(" ")}`).digest("hex");
  const { error } = await sb
    .from("game_analyses")
    .upsert({ user_id: data.user.id, game_hash }, { onConflict: "user_id,game_hash", ignoreDuplicates: true });
  if (error) {
    console.error("Couldn't count an analysed game:", error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
