import { requireAdmin } from "@/lib/stats/requireAdmin";
import { ADMIN_TZ, buildUserStats, type AdminStats, type AnalysisRow, type AnalysisStats, type AuthUserLite, type FeedbackItem, type PlayerVisits, buildAnalysesByPlayer, buildReportViewers, buildReturning, type ProfileLite, type ReportRow, type SiteStats } from "@/lib/stats/admin";

/** Dashboard numbers for the site owner. Anyone else gets a plain 404. */
export async function GET(request: Request) {
  const sb = await requireAdmin(request);
  if (!sb) return new Response("Not found", { status: 404 });

  const url = new URL(request.url);
  // Quick "am I the admin?" check, used to show the Admin link in the menu.
  if (url.searchParams.has("check")) return new Response(null, { status: 204 });
  const days = [7, 30, 90].includes(Number(url.searchParams.get("days"))) ? Number(url.searchParams.get("days")) : 30;
  const tz = process.env.ADMIN_TIMEZONE || ADMIN_TZ;
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const notes: string[] = [];

  // Every account (Supabase lists them 1000 at a time).
  const users: AuthUserLite[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) {
      notes.push(`Couldn't list accounts: ${error.message}`);
      break;
    }
    for (const u of data.users) {
      users.push({ id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, provider: u.app_metadata?.provider ?? null });
    }
    if (data.users.length < 1000) break;
  }

  const cols = "id, username, display_name, avatar_url, games_played, current_streak, updated_at, solved:progress->stats->puzzlesSolved";
  const withElo = await sb.from("profiles").select(`${cols}, elo`).limit(50_000);
  const profiles = withElo.error ? await sb.from("profiles").select(cols).limit(50_000) : withElo;
  if (profiles.error) notes.push(`Couldn't read profiles: ${profiles.error.message}`);

  const games = await sb.from("games").select("played_at").gte("played_at", since).limit(100_000);
  if (games.error) notes.push(`Couldn't read games: ${games.error.message}`);

  let site: SiteStats | null = null;
  const visits = await sb.rpc("admin_site_stats", { days, tz });
  if (visits.error) notes.push("Visit tracking isn't set up yet: run supabase/migrations/0006_site_stats.sql in Supabase.");
  else {
    site = visits.data as SiteStats;
    // Try to save a row the table's own rules reject: nothing is stored, but the error tells whether saving is allowed.
    const { error } = await sb.from("site_events").insert({ visitor_id: "check", session_id: "check", kind: "check", path: "/" });
    if (error && error.code !== "23514") {
      notes.push(`Visits can't be saved (${error.message}). Run supabase/migrations/0008_visit_permissions.sql in Supabase.`);
    }
  }

  const analysed = await sb.rpc("admin_analysis_stats", { days, tz });
  if (analysed.error) notes.push("Analysed games aren't being counted yet: run supabase/migrations/0007_game_analyses.sql in Supabase.");
  const analyses = analysed.error ? null : (analysed.data as AnalysisStats);

  const fbCols = "id, created_at, kind, message, contact, path, user_id";
  const withReplies = await sb.from("feedback").select(`${fbCols}, reply, done, answered_at, seen_at, guest_key`).order("created_at", { ascending: false }).limit(100);
  const canReply = !withReplies.error;
  const fb = canReply ? withReplies : await sb.from("feedback").select(fbCols).order("created_at", { ascending: false }).limit(100);
  if (!canReply && !fb.error) notes.push("Replying to feedback isn't switched on yet: run supabase/migrations/0013_feedback_replies.sql in Supabase.");
  if (fb.error) notes.push("The feedback box isn't saving yet: run supabase/migrations/0009_feedback.sql in Supabase.");
  const nameOf = new Map(((profiles.data ?? []) as unknown as ProfileLite[]).map((p) => [p.id, p.display_name || p.username]));
  const emailOf = new Map(users.map((u) => [u.id, u.email]));
  const feedback = fb.error
    ? null
    : ((fb.data ?? []) as unknown as (FeedbackItem & { guest_key?: string | null })[]).map(({ guest_key, ...f }): FeedbackItem => ({
        ...f,
        name: f.user_id ? (nameOf.get(f.user_id) ?? null) : null,
        email: f.user_id ? (emailOf.get(f.user_id) ?? null) : null,
        reachable: Boolean(f.user_id || guest_key), // the key itself stays on the server
      }));

  const pv = await sb.rpc("admin_player_visits", { days, tz });
  if (pv.error) notes.push("Return visits per player aren't tracked yet: run supabase/migrations/0010_returning_players.sql in Supabase.");
  const profileRows = ((profiles.data ?? []) as unknown as ProfileLite[]);
  const returning = pv.error ? null : buildReturning((pv.data ?? []) as PlayerVisits[], users, profileRows);

  // Who analysed how many games. Read newest first, 1000 rows at a time (Supabase's limit).
  let analysisRows: AnalysisRow[] | null = analyses ? [] : null;
  for (let before: number | null = null, page = 0; analysisRows; page++) {
    if (page === 50) {
      notes.push("Games analysed per player counts only the latest 50,000 games.");
      break;
    }
    let query = sb.from("game_analyses").select("id, created_at, user_id").order("id", { ascending: false }).limit(1000);
    if (before !== null) query = query.lt("id", before);
    const { data, error } = await query;
    if (error) {
      notes.push(`Couldn't read games analysed per player: ${error.message}`);
      analysisRows = null;
      break;
    }
    const batch = data as AnalysisRow[];
    analysisRows.push(...batch);
    if (batch.length < 1000) break;
    before = batch[batch.length - 1].id;
  }
  const analysesByPlayer = analysisRows && buildAnalysesByPlayer(analysisRows, users, profileRows, { days, tz });

  // Supabase returns at most 1000 rows at a time.
  let reportRows: ReportRow[] | null = [];
  for (let from = 0; from < 20_000; from += 1000) {
    const { data, error } = await sb
      .from("player_reports")
      .select("created_at, user_id, site, chess_username, games_requested, games_analysed, finished")
      .gte("created_at", since)
      .order("id", { ascending: false })
      .range(from, from + 999);
    if (error) {
      notes.push("Game report views aren't being saved yet: run supabase/migrations/0012_player_reports.sql in Supabase.");
      reportRows = null;
      break;
    }
    reportRows.push(...(data as ReportRow[]));
    if (data.length < 1000) break;
  }
  const reports = reportRows && buildReportViewers(reportRows, users, profileRows);

  const body: AdminStats = {
    days,
    generatedAt: new Date().toISOString(),
    users: buildUserStats(users, ((profiles.data ?? []) as unknown as ProfileLite[]).map((p) => ({ ...p, solved: Number(p.solved ?? 0) || 0 })), ((games.data ?? []) as { played_at: string }[]).map((g) => g.played_at), { days, tz }),
    site,
    analyses,
    analysesByPlayer,
    feedback,
    canReply,
    returning,
    reports,
    notes,
  };
  return Response.json(body, { headers: { "cache-control": "no-store" } });
}
