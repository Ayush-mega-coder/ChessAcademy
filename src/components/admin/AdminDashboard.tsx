"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { startAccount, useAccount } from "@/lib/account/account";
import { supabase } from "@/lib/account/supabase";
import type { AdminStats, AnalysesByPlayer, Person, ReportViewer } from "@/lib/stats/admin";
import { Avatar } from "@/components/account/Avatar";
import { Button } from "@/components/ui/Button";
import { BarChart } from "./BarChart";
import { FeedbackAnswer } from "./FeedbackAnswer";

type Load = { state: "loading" } | { state: "denied" } | { state: "error"; message: string } | { state: "ok"; data: AdminStats };

const RANGES = [7, 30, 90] as const;

export function formatDuration(seconds: number) {
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function ago(iso: string | null, now = Date.now()) {
  if (!iso) return "—";
  const s = Math.max(0, (now - Date.parse(iso)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 30 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function AdminDashboard() {
  const account = useAccount();
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => startAccount(), []);

  const fetchStats = useCallback(async (range: number) => {
    const auth = supabase()?.auth;
    const token = (await auth?.getSession())?.data.session?.access_token;
    if (!auth || !token) return { state: "denied" } as Load;
    const read = (t: string) => fetch(`/api/admin/stats?days=${range}`, { headers: { authorization: `Bearer ${t}` }, cache: "no-store" });
    try {
      let res = await read(token);
      if (res.status === 404) {
        // Not the admin, or a sign-in that has ended on the server. Renewing it tells which.
        const { data, error } = await auth.refreshSession();
        if (error?.status && error.status >= 400 && error.status < 500 && error.status !== 429) {
          await auth.signOut({ scope: "local" }); // ended: forget it here too, so the page asks to sign in again
          return { state: "loading" } as Load;
        }
        const renewed = data.session?.access_token;
        if (renewed) res = await read(renewed);
      }
      if (res.status === 404) return { state: "denied" } as Load;
      if (!res.ok) return { state: "error", message: `The server answered ${res.status}.` } as Load;
      return { state: "ok", data: (await res.json()) as AdminStats } as Load;
    } catch {
      return { state: "error", message: "Network problem — check your connection." } as Load;
    }
  }, []);

  const signedIn = account.status === "signed-in";
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    void fetchStats(days).then((l) => !cancelled && setLoad(l));
    return () => {
      cancelled = true;
    };
  }, [signedIn, days, tick, fetchStats]);

  if (account.status === "disabled") return <p className="text-fog-300">Accounts aren&apos;t switched on for this site.</p>;
  if (account.status === "signed-out")
    return (
      <p className="text-fog-300">
        <Link href="/login?next=/admin" className="text-azure-300">Sign in</Link> to continue.
      </p>
    );
  if (load.state === "denied") return <p className="text-fog-300" data-testid="admin-denied">This page could not be found.</p>;

  const data = load.state === "ok" ? load.data : null;

  return (
    <div className="space-y-6" data-testid="admin">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.22em] text-azure-400">Admin</p>
          <h1 className="font-display text-3xl font-semibold text-fog-50">Site stats</h1>
          {data && <p className="mt-1 text-xs text-fog-500">Updated {new Date(data.generatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs" role="radiogroup" aria-label="Date range">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={days === r}
                onClick={() => {
                  setLoad({ state: "loading" });
                  setDays(r);
                }}
                className={`rounded-md px-3 py-1.5 font-semibold ${days === r ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
              >
                {r} days
              </button>
            ))}
          </div>
          <Button size="sm" variant="secondary" onClick={() => setTick((t) => t + 1)}>Refresh</Button>
        </div>
      </div>

      {load.state === "error" && <p className="rounded-xl bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/30">{load.message}</p>}
      {data?.notes.map((n) => (
        <p key={n} className="rounded-xl bg-gold/10 p-3 text-sm text-gold ring-1 ring-gold/30">{n}</p>
      ))}

      {!data ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink-700/40" />)}</div>
      ) : (
        <Body data={data} />
      )}
    </div>
  );
}

function Body({ data }: { data: AdminStats }) {
  const u = data.users;
  const s = data.site;
  const a = data.analyses;
  const range = `last ${data.days} days`;
  const kpis: { label: string; value: ReactNode; sub: string }[] = [
    { label: "Players", value: u.players, sub: `+${u.newToday} today` },
    { label: "New players", value: u.newInRange, sub: range },
    { label: "Signed in · 24 h", value: u.signedIn.day, sub: `7 d: ${u.signedIn.week} · 30 d: ${u.signedIn.month}` },
    { label: "Active players", value: u.activeInRange, sub: `trained, played or analysed · ${range}` },
    { label: "Visitors today", value: s ? s.visitorsToday : "—", sub: s ? `${s.onlineNow} on the site now` : "needs visit tracking" },
    { label: "Visits", value: s ? s.visits : "—", sub: s ? `${s.visitors} unique visitors · ${s.pageViews} page views${data.ownVisitsHidden ? " · without yours" : ""}` : range },
    { label: "Avg time per visit", value: s ? formatDuration(s.avgSeconds) : "—", sub: s ? `${s.totalHours} h on the site in total` : range },
    { label: "Games played", value: u.gamesInRange, sub: `${u.puzzlesSolved} puzzles solved (all time)` },
    { label: "Games analysed", value: a ? a.inRange : "—", sub: a ? `${range} · ${a.today} today · ${a.total} all time` : "needs migration 0007" },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="glass rounded-2xl p-4 last:col-span-2 sm:p-5 lg:last:col-span-1" data-testid={`kpi-${k.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
            <p className="text-xs font-medium text-fog-400">{k.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-fog-50 sm:text-3xl">{k.value}</p>
            <p className="mt-1 text-xs text-fog-400">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Visits per day">
          {s ? <BarChart data={s.daily.map((d) => ({ day: d.day, value: d.visits }))} unit={["visit", "visits"]} testId="chart-visits" /> : <Empty>Run migration 0006 to start counting visits.</Empty>}
        </Panel>
        <Panel title="New players per day">
          <BarChart data={u.signupsDaily} unit={["sign-up", "sign-ups"]} testId="chart-signups" />
        </Panel>
        <Panel title="Games per day">
          <BarChart data={u.gamesDaily} unit={["game", "games"]} testId="chart-games" />
        </Panel>
        <Panel title="Games analysed per day">
          {a ? <BarChart data={a.daily} unit={["game", "games"]} testId="chart-analyses" /> : <Empty>Run migration 0007 to start counting analysed games.</Empty>}
        </Panel>
      </div>

      {s && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Most visited pages">
            <Bars rows={s.topPages.map((p) => ({ label: p.path, value: p.views, note: `${p.visitors} visitors` }))} empty="No page views yet." />
          </Panel>
          <Panel title="Devices">
            <Bars rows={s.devices.map((d) => ({ label: d.device[0].toUpperCase() + d.device.slice(1), value: d.visits }))} empty="No visits yet." />
          </Panel>
          <Panel title="Where visitors come from">
            <Bars rows={s.referrers.map((r) => ({ label: r.referrer, value: r.visits }))} empty="Mostly direct visits so far." />
          </Panel>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Newest players">
          <People rows={u.recentSignups} empty="No sign-ups yet." />
        </Panel>
        <Panel title="Recent logins">
          <People rows={u.recentLogins} empty="Nobody has signed in yet." />
        </Panel>
        <Panel title="Most active players">
          {u.topPlayers.length === 0 ? (
            <Empty>No activity yet.</Empty>
          ) : (
            <ul className="divide-y divide-white/5">
              {u.topPlayers.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2">
                  <Avatar url={p.avatar} name={p.name} size={28} />
                  <Link href={p.username ? `/u/${p.username}` : "#"} className="min-w-0 flex-1 truncate text-sm text-fog-100 hover:text-azure-200">
                    {p.name}
                  </Link>
                  <span className="shrink-0 text-right text-xs tabular-nums text-fog-400">
                    {p.solved} puzzles · {p.games} games{p.elo ? ` · ${p.elo}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title={`Games analysed by each player${data.analysesByPlayer ? ` · ${data.analysesByPlayer.players.length}` : ""}`}>
        {!data.analysesByPlayer ? (
          <Empty>{a ? "Couldn't load this list. Try Refresh." : "Run migration 0007 to start counting analysed games."}</Empty>
        ) : (
          <PlayerAnalysesTable data={data.analysesByPlayer} days={data.days} />
        )}
      </Panel>
      <Panel title={`Who saw their game report${data.reports ? ` · ${data.reports.length}` : ""}`}>
        {!data.reports ? (
          <Empty>Run migration 0012 to see who views their 20-game report.</Empty>
        ) : data.reports.length === 0 ? (
          <Empty>Nobody has seen a report in the {range} yet.</Empty>
        ) : (
          <ReportViewers rows={data.reports} range={range} />
        )}
      </Panel>
      <Panel title="Players coming back">
        {!data.returning ? (
          <Empty>Run migration 0010 to see each player&apos;s visits.</Empty>
        ) : data.returning.length === 0 ? (
          <Empty>No signed-in visits recorded yet. Players show up here after their next visit.</Empty>
        ) : (
          <div className="scroll-thin max-h-[32rem] overflow-auto" data-testid="admin-returning">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-fog-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Player</th>
                  <th className="px-2 py-2 text-right font-medium">Visits</th>
                  <th className="px-2 py-2 text-right font-medium">Days active</th>
                  <th className="px-2 py-2 text-right font-medium">Time</th>
                  <th className="py-2 pl-2 text-right font-medium">Last visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.returning.map((p) => (
                  <tr key={p.id} title={`All time: ${p.visitsAll} visits on ${p.activeDaysAll} days · first seen ${ago(p.firstVisit)}`}>
                    <td className="py-2 pr-3">
                      <span className="flex items-center gap-2">
                        <Avatar url={p.avatar} name={p.name} size={24} />
                        <span className="min-w-0">
                          <Link href={p.username ? `/u/${p.username}` : "#"} className="block truncate text-fog-100 hover:text-azure-200">{p.name}</Link>
                          <span className="block truncate text-xs text-fog-500">{p.email ?? ""}</span>
                        </span>
                        {p.activeDaysAll > 1 && <span className="shrink-0 rounded-md bg-success/15 px-1.5 py-0.5 text-[10px] font-semibold text-success">returning</span>}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums text-fog-200">{p.visits}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-fog-200">{p.activeDays}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-fog-300">{formatDuration(p.seconds)}</td>
                    <td className="py-2 pl-2 text-right text-xs text-fog-400">{ago(p.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-fog-500">Visits, days and time are for the {range}. Hover a row for all-time numbers. A player is linked to a browser once they sign in on it; later visits from that browser count even if they stay signed out.</p>
          </div>
        )}
      </Panel>
      <Panel title={`Feedback & suggestions${data.feedback ? ` · ${data.feedback.length}` : ""}`}>
        {!data.feedback ? (
          <Empty>Run migration 0009 to start saving feedback.</Empty>
        ) : data.feedback.length === 0 ? (
          <Empty>No feedback yet.</Empty>
        ) : (
          <ul className="scroll-thin max-h-[32rem] divide-y divide-white/5 overflow-y-auto" data-testid="admin-feedback">
            {data.feedback.map((f) => (
                <li key={f.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-fog-500">
                    <span className={`rounded-md px-1.5 py-0.5 font-semibold ${f.kind === "bug" ? "bg-danger/15 text-danger" : f.kind === "suggestion" ? "bg-azure-500/15 text-azure-200" : "bg-white/5 text-fog-300"}`}>
                      {f.kind}
                    </span>
                    <span>{ago(f.created_at)}</span>
                    {f.path && <span className="font-mono">{f.path}</span>}
                    <span>{f.user_id ? (f.name ?? f.email ?? "signed-in player") : "not signed in"}</span>
                    {f.contact && <span className="text-fog-300">{f.contact}</span>}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-fog-100">{f.message}</p>
                  {data.canReply && <FeedbackAnswer key={data.generatedAt} item={f} />}
                </li>
            ))}
          </ul>
        )}
      </Panel>
      <p className="text-[11px] text-fog-500">
        Visits are counted by this site itself: an anonymous id per browser, a new visit after 30 minutes away, and time counted only while the tab is open and in use. Admin pages aren&apos;t counted. Days are in India time.
      </p>
    </>
  );
}

function PlayerAnalysesTable({ data, days }: { data: AnalysesByPlayer; days: number }) {
  const { players, guests } = data;
  if (!players.length && !guests.total) return <Empty>No games analysed yet.</Empty>;
  return (
    <div data-testid="admin-player-analyses">
      <div className="scroll-thin max-h-[32rem] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-fog-500">
            <tr>
              <th className="py-2 pr-3 font-medium">Player</th>
              <th className="px-2 py-2 text-right font-medium">{days} days</th>
              <th className="px-2 py-2 text-right font-medium">All time</th>
              <th className="py-2 pl-2 text-right font-medium">Latest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {players.map((p) => (
              <tr key={p.id}>
                <td className="w-full max-w-0 py-2 pr-3">
                  <span className="flex items-center gap-2">
                    <Avatar url={p.avatar} name={p.name} size={24} />
                    <span className="min-w-0">
                      <Link href={p.username ? `/u/${p.username}` : "#"} className="block truncate text-fog-100 hover:text-azure-200">{p.name}</Link>
                      <span className="block truncate text-xs text-fog-500">{p.email ?? ""}</span>
                    </span>
                  </span>
                </td>
                <td className="px-2 py-2 text-right font-semibold tabular-nums text-fog-100">{p.inRange}</td>
                <td className="px-2 py-2 text-right tabular-nums text-fog-300">{p.total}</td>
                <td className="whitespace-nowrap py-2 pl-2 text-right text-xs text-fog-400">{ago(p.at)}</td>
              </tr>
            ))}
            {guests.total > 0 && (
              <tr>
                <td className="py-2 pr-3 text-fog-400">Not signed in</td>
                <td className="px-2 py-2 text-right tabular-nums text-fog-300">{guests.inRange}</td>
                <td className="px-2 py-2 text-right tabular-nums text-fog-300">{guests.total}</td>
                <td />
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-fog-500">
        Each game counts once per player, even if they analyse it again. Games inside a 10/20-game report count too. &quot;Not signed in&quot; also includes deleted accounts.
      </p>
    </div>
  );
}

const REPORT_FILTERS = [
  { id: "20", label: "20 games" },
  { id: "all", label: "10 or 20 games" },
] as const;

function ReportViewers({ rows, range }: { rows: ReportViewer[]; range: string }) {
  const [filter, setFilter] = useState<(typeof REPORT_FILTERS)[number]["id"]>("20");
  const shown = filter === "20" ? rows.filter((r) => r.reports20 > 0) : rows;
  return (
    <div data-testid="admin-reports">
      <div className="mb-2 flex w-fit gap-1 rounded-lg bg-ink-900/60 p-1 text-xs" role="radiogroup" aria-label="Report length">
        {REPORT_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-md px-3 py-1.5 font-semibold ${filter === f.id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
          >
            {f.label} · {f.id === "20" ? rows.filter((r) => r.reports20 > 0).length : rows.length}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <Empty>Nobody has seen a 20-game report in the {range} yet.</Empty>
      ) : (
        <ul className="scroll-thin max-h-[32rem] divide-y divide-white/5 overflow-y-auto">
          {shown.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2.5">
              <Avatar url={p.avatar} name={p.name} size={28} />
              <span className="min-w-0 flex-1">
                <Link href={p.username ? `/u/${p.username}` : "#"} className="block truncate text-sm text-fog-100 hover:text-azure-200">{p.name}</Link>
                <span className="block truncate text-xs text-fog-500">{p.email ?? ""}</span>
                <a
                  href={p.site === "lichess" ? `https://lichess.org/@/${p.chessUsername}` : `https://www.chess.com/member/${p.chessUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-xs text-azure-300 hover:text-azure-200"
                >
                  {p.chessUsername} on {p.site === "lichess" ? "Lichess" : "Chess.com"}
                </a>
              </span>
              <span className="shrink-0 text-right text-xs tabular-nums text-fog-400">
                {p.reports20 > 0 && <span className="block text-fog-200">{p.reports20} × 20 games</span>}
                {p.reports10 > 0 && <span className="block text-fog-200">{p.reports10} × 10 games</span>}
                <span className="block">{ago(p.at)}</span>
                <span className={`block ${p.lastFinished ? "text-success" : "text-gold"}`}>
                  {p.lastFinished ? "Finished" : "Left early"} · {p.lastAnalysed} of {p.lastRequested}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-fog-500">
        Reports in the {range}. The time and progress are for each player&apos;s latest report. &quot;Left early&quot; also covers a report that is still running.
      </p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-fog-500">{children}</p>;
}

function Bars({ rows, empty }: { rows: { label: string; value: number; note?: string }[]; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} title={r.note}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-fog-200">{r.label}</span>
            <span className="shrink-0 tabular-nums text-fog-300">{r.value}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-ink-900">
            <div className="h-full rounded-full bg-azure-500" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function People({ rows, empty }: { rows: Person[]; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="divide-y divide-white/5">
      {rows.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2">
          <Avatar url={p.avatar} name={p.name} size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-fog-100">{p.name}</span>
            <span className="block truncate text-xs text-fog-500">{p.email ?? (p.username ? `@${p.username}` : "")}</span>
          </span>
          <span className="shrink-0 text-xs text-fog-400">{ago(p.at)}</span>
        </li>
      ))}
    </ul>
  );
}
