import { adminClient } from "@/lib/online/server";
import { cleanReport } from "@/lib/stats/report";

/** Notes that a signed-in player is looking at their 10/20-game report, for the /admin dashboard. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return new Response(null, { status: 503 });
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return new Response(null, { status: 401 });
  const { data } = await sb.auth.getUser(token);
  if (!data?.user) return new Response(null, { status: 401 });

  const r = cleanReport(await request.json().catch(() => null));
  if (!r) return new Response(null, { status: 400 });
  const { error } = await sb.from("player_reports").upsert(
    {
      user_id: data.user.id,
      run_id: r.runId,
      site: r.site,
      chess_username: r.username,
      games_requested: r.requested,
      games_analysed: r.analysed,
      finished: r.finished,
    },
    { onConflict: "user_id,run_id" },
  );
  if (error) {
    console.error("Couldn't note a player report:", error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
