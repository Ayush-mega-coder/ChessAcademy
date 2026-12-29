/** Numbers for the /admin dashboard, worked out from Supabase rows (pure, so it can be tested). */

export const ADMIN_TZ = "Asia/Kolkata";

export interface AuthUserLite {
  id: string;
  email?: string | null;
  created_at: string;
  last_sign_in_at?: string | null;
  provider?: string | null;
}

export interface ProfileLite {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  games_played: number | null;
  current_streak: number | null;
  updated_at: string | null;
  solved: number | null;
  elo?: number | null;
  /** Days (YYYY-MM-DD, the player's own time) on which they trained. */
  active_days?: string[] | null;
}

export interface Person {
  id: string;
  name: string;
  username: string | null;
  email: string | null;
  avatar: string | null;
  at: string | null;
  provider?: string | null;
}

export interface UserStats {
  players: number;
  newToday: number;
  newInRange: number;
  signedIn: { day: number; week: number; month: number };
  activeInRange: number;
  gamesInRange: number;
  puzzlesSolved: number;
  signupsDaily: { day: string; value: number }[];
  gamesDaily: { day: string; value: number }[];
  recentSignups: Person[];
  recentLogins: Person[];
  topPlayers: (Person & { solved: number; games: number; streak: number; elo: number | null })[];
}

/** YYYY-MM-DD for a moment in the given time zone. */
export function dayKey(iso: string | Date, tz = ADMIN_TZ): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

/** The last `days` day keys, oldest first, ending today. */
export function lastDays(days: number, now = new Date(), tz = ADMIN_TZ): string[] {
  const out: string[] = [];
  for (let i = days - 1; i >= 0; i--) out.push(dayKey(new Date(now.getTime() - i * 86_400_000), tz));
  return [...new Set(out)];
}

function countByDay(dates: string[], keys: string[], tz: string) {
  const counts = new Map(keys.map((k) => [k, 0]));
  for (const d of dates) {
    const k = dayKey(d, tz);
    if (counts.has(k)) counts.set(k, counts.get(k)! + 1);
  }
  return keys.map((day) => ({ day, value: counts.get(day)! }));
}

export function buildUserStats(
  users: AuthUserLite[],
  profiles: ProfileLite[],
  gameDates: string[],
  {
    days,
    now = new Date(),
    tz = ADMIN_TZ,
    playedOrAnalysed = [],
  }: { days: number; now?: Date; tz?: string; /** Players with a game or an analysed game in the range. */ playedOrAnalysed?: Iterable<string> },
): UserStats {
  const since = now.getTime() - days * 86_400_000;
  const within = (iso: string | null | undefined, ms: number) => Boolean(iso) && now.getTime() - Date.parse(iso!) <= ms;
  const keys = lastDays(days, now, tz);
  const today = dayKey(now, tz);
  // Someone is active when they trained, played or analysed. Signing up alone doesn't count.
  const known = new Set(users.map((u) => u.id));
  const active = new Set([...playedOrAnalysed].filter((id) => known.has(id)));
  for (const p of profiles) {
    if (known.has(p.id) && Array.isArray(p.active_days) && p.active_days.some((d) => typeof d === "string" && d >= keys[0])) active.add(p.id);
  }
  const byId = new Map(profiles.map((p) => [p.id, p]));

  const person = (u: AuthUserLite, at: string | null | undefined): Person => {
    const p = byId.get(u.id);
    return {
      id: u.id,
      name: p?.display_name || p?.username || u.email?.split("@")[0] || "Player",
      username: p?.username ?? null,
      email: u.email ?? null,
      avatar: p?.avatar_url ?? null,
      at: at ?? null,
      provider: u.provider ?? null,
    };
  };

  return {
    players: users.length,
    newToday: users.filter((u) => dayKey(u.created_at, tz) === today).length,
    newInRange: users.filter((u) => Date.parse(u.created_at) >= since).length,
    signedIn: {
      day: users.filter((u) => within(u.last_sign_in_at, 86_400_000)).length,
      week: users.filter((u) => within(u.last_sign_in_at, 7 * 86_400_000)).length,
      month: users.filter((u) => within(u.last_sign_in_at, 30 * 86_400_000)).length,
    },
    activeInRange: active.size,
    gamesInRange: gameDates.filter((d) => Date.parse(d) >= since).length,
    puzzlesSolved: profiles.reduce((n, p) => n + (p.solved ?? 0), 0),
    signupsDaily: countByDay(users.map((u) => u.created_at), keys, tz),
    gamesDaily: countByDay(gameDates, keys, tz),
    recentSignups: [...users].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10).map((u) => person(u, u.created_at)),
    recentLogins: users
      .filter((u) => u.last_sign_in_at)
      .sort((a, b) => b.last_sign_in_at!.localeCompare(a.last_sign_in_at!))
      .slice(0, 10)
      .map((u) => person(u, u.last_sign_in_at)),
    topPlayers: profiles
      .map((p) => ({ p, score: (p.solved ?? 0) + 3 * (p.games_played ?? 0) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(({ p }) => ({
        id: p.id,
        name: p.display_name || p.username,
        username: p.username,
        email: users.find((u) => u.id === p.id)?.email ?? null,
        avatar: p.avatar_url,
        at: p.updated_at,
        solved: p.solved ?? 0,
        games: p.games_played ?? 0,
        streak: p.current_streak ?? 0,
        elo: p.elo ?? null,
      })),
  };
}

/** Accounts whose own visits are left out of the visit numbers: the admins, plus any in STATS_HIDE_EMAILS. */
export function isHiddenEmail(email: string | null | undefined): boolean {
  return isAdminEmail(email) || isAdminEmail(email, process.env.STATS_HIDE_EMAILS ?? "");
}

/** Comma-separated list from ADMIN_EMAILS. */
export function isAdminEmail(email: string | null | undefined, list = process.env.ADMIN_EMAILS ?? ""): boolean {
  if (!email) return false;
  const admins = list
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.trim().toLowerCase());
}

export interface SiteStats {
  visits: number;
  visitors: number;
  pageViews: number;
  avgSeconds: number;
  totalHours: number;
  visitorsToday: number;
  onlineNow: number;
  daily: { day: string; visits: number; visitors: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  devices: { device: string; visits: number }[];
  referrers: { referrer: string; visits: number }[];
}

export interface AnalysisStats {
  total: number;
  inRange: number;
  today: number;
  daily: { day: string; value: number }[];
}

export interface PlayerVisits {
  user_id: string;
  visits: number;
  active_days: number;
  visits_all: number;
  active_days_all: number;
  seconds: number | null;
  last_visit: string;
  first_visit: string;
}

export interface ReturningPlayer extends Person {
  visits: number;
  activeDays: number;
  visitsAll: number;
  activeDaysAll: number;
  seconds: number;
  firstVisit: string;
}

/** Joins per-player visit numbers with account names. */
export function buildReturning(rows: PlayerVisits[], users: AuthUserLite[], profiles: ProfileLite[]): ReturningPlayer[] {
  const userById = new Map(users.map((u) => [u.id, u]));
  const profById = new Map(profiles.map((p) => [p.id, p]));
  return rows
    .filter((r) => userById.has(r.user_id))
    .map((r) => {
      const u = userById.get(r.user_id)!;
      const p = profById.get(r.user_id);
      return {
        id: r.user_id,
        name: p?.display_name || p?.username || u.email?.split("@")[0] || "Player",
        username: p?.username ?? null,
        email: u.email ?? null,
        avatar: p?.avatar_url ?? null,
        at: r.last_visit,
        visits: Number(r.visits) || 0,
        activeDays: Number(r.active_days) || 0,
        visitsAll: Number(r.visits_all) || 0,
        activeDaysAll: Number(r.active_days_all) || 0,
        seconds: Number(r.seconds) || 0,
        firstVisit: r.first_visit,
      };
    });
}

/** A row of player_reports: one run of the 10/20-game report. */
export interface ReportRow {
  created_at: string;
  user_id: string;
  site: string;
  chess_username: string;
  games_requested: number;
  games_analysed: number;
  finished: boolean;
}

/** One player who has seen their 10/20-game report; `at` is their latest one. */
export interface ReportViewer extends Person {
  /** Reports on the last 20 games, and on the last 10. */
  reports20: number;
  reports10: number;
  site: string;
  chessUsername: string;
  lastRequested: number;
  lastAnalysed: number;
  lastFinished: boolean;
}

/** Groups report runs by player, latest first. */
export function buildReportViewers(rows: ReportRow[], users: AuthUserLite[], profiles: ProfileLite[]): ReportViewer[] {
  const userById = new Map(users.map((u) => [u.id, u]));
  const profById = new Map(profiles.map((p) => [p.id, p]));
  const out = new Map<string, ReportViewer>();
  for (const r of [...rows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))) {
    let v = out.get(r.user_id);
    if (!v) {
      const u = userById.get(r.user_id);
      const p = profById.get(r.user_id);
      v = {
        id: r.user_id,
        name: p?.display_name || p?.username || u?.email?.split("@")[0] || "Player",
        username: p?.username ?? null,
        email: u?.email ?? null,
        avatar: p?.avatar_url ?? null,
        at: r.created_at,
        reports20: 0,
        reports10: 0,
        site: r.site,
        chessUsername: r.chess_username,
        lastRequested: r.games_requested,
        lastAnalysed: r.games_analysed,
        lastFinished: r.finished,
      };
      out.set(r.user_id, v);
    }
    if (r.games_requested === 20) v.reports20++;
    else v.reports10++;
  }
  return [...out.values()];
}

/** A row of game_analyses: one analysed game. No user_id for guests and deleted accounts. */
export interface AnalysisRow {
  id: number;
  created_at: string;
  user_id: string | null;
}

/** One signed-in player's analysed games; `at` is their latest one. */
export interface PlayerAnalyses extends Person {
  inRange: number;
  total: number;
}

export interface AnalysesByPlayer {
  players: PlayerAnalyses[];
  guests: { inRange: number; total: number };
}

/** Counts analysed games per player, most in the range first. Days match the "Games analysed" card. */
export function buildAnalysesByPlayer(
  rows: AnalysisRow[],
  users: AuthUserLite[],
  profiles: ProfileLite[],
  { days, now = new Date(), tz = ADMIN_TZ }: { days: number; now?: Date; tz?: string },
): AnalysesByPlayer {
  const userById = new Map(users.map((u) => [u.id, u]));
  const profById = new Map(profiles.map((p) => [p.id, p]));
  const firstDay = lastDays(days, now, tz)[0];
  const roughStart = now.getTime() - (days + 1) * 86_400_000;
  const guests = { inRange: 0, total: 0 };
  const out = new Map<string, PlayerAnalyses>();
  for (const r of rows) {
    const recent = Date.parse(r.created_at) >= roughStart && dayKey(r.created_at, tz) >= firstDay;
    let count: { inRange: number; total: number } = guests;
    if (r.user_id) {
      let v = out.get(r.user_id);
      if (!v) {
        const u = userById.get(r.user_id);
        const p = profById.get(r.user_id);
        v = {
          id: r.user_id,
          name: p?.display_name || p?.username || u?.email?.split("@")[0] || "Player",
          username: p?.username ?? null,
          email: u?.email ?? null,
          avatar: p?.avatar_url ?? null,
          at: r.created_at,
          inRange: 0,
          total: 0,
        };
        out.set(r.user_id, v);
      }
      if (Date.parse(r.created_at) > Date.parse(v.at!)) v.at = r.created_at;
      count = v;
    }
    count.total++;
    if (recent) count.inRange++;
  }
  const players = [...out.values()].sort((a, b) => b.inRange - a.inRange || b.total - a.total || Date.parse(b.at!) - Date.parse(a.at!));
  return { players, guests };
}

export interface FeedbackItem {
  id: number;
  created_at: string;
  kind: string;
  message: string;
  contact: string | null;
  path: string | null;
  user_id: string | null;
  /** The sender's account, when they were signed in. */
  name?: string | null;
  email?: string | null;
  /** Missing until migration 0013 has been run. */
  reply?: string | null;
  done?: boolean;
  answered_at?: string | null;
  seen_at?: string | null;
  /** Signed out, but their browser can show them a reply. */
  reachable?: boolean;
}

export interface AdminStats {
  days: number;
  generatedAt: string;
  users: UserStats;
  /** null until migration 0006 has been run. */
  site: SiteStats | null;
  /** The admins\' own visits are left out of `site`. */
  ownVisitsHidden: boolean;
  /** Games analysed; null until migration 0007 has been run. */
  analyses: AnalysisStats | null;
  /** Games analysed by each player; null until migration 0007 has been run. */
  analysesByPlayer: AnalysesByPlayer | null;
  /** Latest messages from the feedback box; null until migration 0009 has been run. */
  feedback: FeedbackItem[] | null;
  /** False until migration 0013 has been run. */
  canReply: boolean;
  /** Signed-in players' visits, newest first; null until migration 0010 has been run. */
  returning: ReturningPlayer[] | null;
  /** Players who saw their 10/20-game report, latest first; null until migration 0012 has been run. */
  reports: ReportViewer[] | null;
  notes: string[];
}
