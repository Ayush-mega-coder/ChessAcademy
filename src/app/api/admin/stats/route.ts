import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/stats/requireAdmin";
import { ADMIN_TZ, buildUserStats, isHiddenEmail, type AdminStats, type AnalysisRow, type AnalysisStats, type AuthUserLite, type FeedbackItem, type PlayerVisits, buildAnalysesByPlayer, buildReportViewers, buildReturning, type ProfileLite, type ReportRow, type SiteStats } from "@/lib/stats/admin";
import { isSignInHost } from "@/lib/stats/track";

/** Supabase returns at most this many rows per read. */
const PAGE = 1000;

type Page = PromiseLike<{ data: unknown; error: { message: string } | null }>;

/** Reads every row, a page at a time. `read` must sort by something unique, or rows could repeat or go missing. */
async function readAll<T>(read: (from: number, to: number) => Page, max: number): Promise<{ rows: T[]; error: string | null; cut: boolean }> {
  const rows: T[] = [];
  for (let from = 0; from < max; from += PAGE) {
    const { data, error } = await read(from, from + PAGE - 1);
    if (error) return { rows, error: error.message, cut: false };
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return { rows, error: null, cut: false };
  }
  return { rows, error: null, cut: true };
}

/** Every account (Supabase lists them 1000 at a time). */
async function readUsers(sb: SupabaseClient, notes: string[]) {
  const users: AuthUserLite[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: PAGE });
    if (error) {
      notes.push(`Couldn't list accounts: ${error.message}`);
      break;
    }
    for (const u of data.users) {
      users.push({ id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, provider: u.app_metadata?.provider ?? null });
    }
    if (data.users.length < PAGE) break;
  }
  return users;
}

async function readProfiles(sb: SupabaseClient, notes: string[]) {
  const cols = "id, username, display_name, avatar_url, games_played, current_streak, updated_at, solved:progress->stats->puzzlesSolved, active_days:progress->activityDays";
  const read = (c: string) => readAll<ProfileLite>((from, to) => sb.from("profiles").select(c).order("id").range(from, to), 50_000);
  const withElo = await read(`${cols}, elo`);
  const got = withElo.error ? await read(cols) : withElo;
  if (got.error) notes.push(`Couldn't read profiles: ${got.error}`);
  return got.rows.map((p) => ({ ...p, solved: Number(p.solved ?? 0) || 0 }));
}

async function readGames(sb: SupabaseClient, since: string, notes: string[]) {
  const got = await readAll<{ played_at: string; user_id: string }>(
    (from, to) => sb.from("games").select("played_at, user_id").gte("played_at", since).order("played_at", { ascending: false }).order("id").range(from, to),
    50_000,
  );
  if (got.error) notes.push(`Couldn't read games: ${got.error}`);
  if (got.cut) notes.push("Games played counts only the latest 50,000 games.");
  return got.rows;
}

/** Visit numbers, without the visits of the accounts in `hide` once migration 0014 has been run. */
async function readSite(sb: SupabaseClient, days: number, tz: string, hide: string[], notes: string[]) {
  let hidden = true;
  let visits = await sb.rpc("admin_site_stats", { days, tz, hide });
  if (visits.error) {
    hidden = false;
    visits = await sb.rpc("admin_site_stats", { days, tz });
    if (!visits.error) notes.push("Your own visits are still counted: run supabase/migrations/0014_hide_own_visits.sql in Supabase.");
  }
  if (visits.error) {
    notes.push("Visit tracking isn't set up yet: run supabase/migrations/0006_site_stats.sql in Supabase.");
    return { site: null, hidden: false };
  }
  const site = visits.data as SiteStats;
  // Try to save a row the table's own rules reject: nothing is stored, but the error tells whether saving is allowed.
  const { error } = await sb.from("site_events").insert({ visitor_id: "check", session_id: "check", kind: "check", path: "/" });
  if (error && error.code !== "23514") {
    notes.push(`Visits can't be saved (${error.message}). Run supabase/migrations/0008_visit_permissions.sql in Supabase.`);
  }
  return { site: { ...site, referrers: (site.referrers ?? []).filter((r) => !isSignInHost(r.referrer)) }, hidden };
}

async function readFeedback(sb: SupabaseClient, notes: string[]) {
  const cols = "id, created_at, kind, message, contact, path, user_id";
  const withReplies = await sb.from("feedback").select(`${cols}, reply, done, answered_at, seen_at, guest_key`).order("created_at", { ascending: false }).limit(100);
  const canReply = !withReplies.error;
  const fb = canReply ? withReplies : await sb.from("feedback").select(cols).order("created_at", { ascending: false }).limit(100);
  if (!canReply && !fb.error) notes.push("Replying to feedback isn't switched on yet: run supabase/migrations/0013_feedback_replies.sql in Supabase.");
  if (fb.error) notes.push("The feedback box isn't saving yet: run supabase/migrations/0009_feedback.sql in Supabase.");
  return { canReply, rows: fb.error ? null : ((fb.data ?? []) as unknown as (FeedbackItem & { guest_key?: string | null })[]) };
}

/** Every analysed game, newest first. */
async function readAnalyses(sb: SupabaseClient, notes: string[]): Promise<AnalysisRow[] | null> {
  const rows: AnalysisRow[] = [];
  for (let before: number | null = null, page = 0; ; page++) {
    if (page === 50) {
      notes.push("Games analysed per player counts only the latest 50,000 games.");
      return rows;
    }
    let query = sb.from("game_analyses").select("id, created_at, user_id").order("id", { ascending: false }).limit(PAGE);
    if (before !== null) query = query.lt("id", before);
    const { data, error } = await query;
    if (error) {
      notes.push(`Couldn't read games analysed per player: ${error.message}`);
      return null;
    }
    const batch = data as AnalysisRow[];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
    before = batch[batch.length - 1].id;
  }
}

async function readReports(sb: SupabaseClient, since: string, notes: string[]) {
  const got = await readAll<ReportRow>(
    (from, to) =>
      sb
        .from("player_reports")
        .select("created_at, user_id, site, chess_username, games_requested, games_analysed, finished")
        .gte("created_at", since)
        .order("id", { ascending: false })
        .range(from, to),
    20_000,
  );
  if (!got.error) return got.rows;
  notes.push("Game report views aren't being saved yet: run supabase/migrations/0012_player_reports.sql in Supabase.");
  return null;
}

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

  // Everything is read at the same time: one after another took several seconds.
  const usersRead = readUsers(sb, notes);
  const [users, profiles, games, { site, hidden }, analysed, fb, pv, analysisRead, reportRows] = await Promise.all([
    usersRead,
    readProfiles(sb, notes),
    readGames(sb, since, notes),
    // Needs the accounts first, to know whose visits to leave out.
    usersRead.then((all) => readSite(sb, days, tz, all.filter((u) => isHiddenEmail(u.email)).map((u) => u.id), notes)),
    sb.rpc("admin_analysis_stats", { days, tz }),
    readFeedback(sb, notes),
    sb.rpc("admin_player_visits", { days, tz }),
    readAnalyses(sb, notes),
    readReports(sb, since, notes),
  ]);

  if (analysed.error) notes.push("Analysed games aren't being counted yet: run supabase/migrations/0007_game_analyses.sql in Supabase.");
  const analyses = analysed.error ? null : (analysed.data as AnalysisStats);
  const analysisRows = analyses && analysisRead;
  if (pv.error) notes.push("Return visits per player aren't tracked yet: run supabase/migrations/0010_returning_players.sql in Supabase.");

  const nameOf = new Map(profiles.map((p) => [p.id, p.display_name || p.username]));
  const emailOf = new Map(users.map((u) => [u.id, u.email]));
  const feedback =
    fb.rows &&
    fb.rows.map(({ guest_key, ...f }): FeedbackItem => ({
      ...f,
      name: f.user_id ? (nameOf.get(f.user_id) ?? null) : null,
      email: f.user_id ? (emailOf.get(f.user_id) ?? null) : null,
      reachable: Boolean(f.user_id || guest_key), // the key itself stays on the server
    }));

  const playedOrAnalysed = [
    ...games.map((g) => g.user_id),
    ...(analysisRows ?? []).filter((r) => r.user_id && Date.parse(r.created_at) >= Date.parse(since)).map((r) => r.user_id!),
  ];

  const body: AdminStats = {
    days,
    generatedAt: new Date().toISOString(),
    users: buildUserStats(users, profiles, games.map((g) => g.played_at), { days, tz, playedOrAnalysed }),
    site,
    ownVisitsHidden: hidden,
    analyses,
    analysesByPlayer: analysisRows && buildAnalysesByPlayer(analysisRows, users, profiles, { days, tz }),
    feedback,
    canReply: fb.canReply,
    returning: pv.error ? null : buildReturning((pv.data ?? []) as PlayerVisits[], users, profiles),
    reports: reportRows && buildReportViewers(reportRows, users, profiles),
    notes,
  };
  return Response.json(body, { headers: { "cache-control": "no-store" } });
}
