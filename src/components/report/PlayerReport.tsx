"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { startAccount, useAccount } from "@/lib/account/account";
import { useProgress } from "@/lib/progress/useProgress";
import { useEngine } from "@/lib/engine/useEngine";
import { EMPTY_BOOK, loadBook, type OpeningBook } from "@/lib/analysis/book";
import { fetchChessComGames, fetchLichessGames, parseGame, type OnlineGame } from "@/lib/analysis/pgn";
import { runReview } from "@/lib/analysis/review";
import { recordAnalysis } from "@/lib/analysis/session";
import { gameId, playerColor, resultFor, summariseGame, type PlayerGame } from "@/lib/report/games";
import { cachedGame, saveGame } from "@/lib/report/cache";
import { buildInsights } from "@/lib/report/insights";
import { reportRecorder } from "@/lib/stats/report";
import { InsightsView } from "./InsightsView";

type Site = "chesscom" | "lichess";

const DEPTHS = [
  { id: "fast", label: "Fast", depth: 10, hint: "≈ 5–10 s a game" },
  { id: "standard", label: "Standard", depth: 14, hint: "≈ 15–30 s a game" },
] as const;

const COUNTS = [10, 20] as const;

type Run =
  | { kind: "idle" }
  | { kind: "fetching" }
  | { kind: "analysing"; game: number; total: number; done: number; moves: number; label: string }
  | { kind: "done"; skipped: number }
  | { kind: "error"; text: string };

const inputClass =
  "min-w-0 flex-1 rounded-lg bg-ink-900/70 px-3 py-2 text-sm text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400";

/** Analysed playable game: the player took part, it has a result and enough moves to judge. */
interface Candidate {
  online: OnlineGame;
  color: "w" | "b";
  parsed: ReturnType<typeof parseGame>;
}

function candidates(list: OnlineGame[], username: string): Candidate[] {
  const out: Candidate[] = [];
  for (const online of list) {
    try {
      const parsed = parseGame(online.pgn);
      const color = playerColor(parsed.headers, username);
      if (!color || parsed.sans.length < 10 || !resultFor(parsed.headers.Result, color)) continue;
      out.push({ online, color, parsed });
    } catch {
      // Unreadable PGN: skip it.
    }
  }
  return out;
}

export function PlayerReport() {
  const account = useAccount();
  // The homepage button opens /report?games=20.
  const wants20 = useSearchParams().get("games") === "20";
  // Always needs an account, even when single-game analysis is open. Local copies without accounts stay open.
  const canAnalyse = account.status === "signed-in" || account.status === "disabled";
  const { progress, hydrated } = useProgress();
  const linked = hydrated ? progress.linked : null;
  const engine = useEngine();
  const [chosenSite, setSite] = useState<Site | null>(null);
  const site: Site = chosenSite ?? (linked && !linked.chesscom && linked.lichess ? "lichess" : "chesscom");
  const [typedName, setUsername] = useState<string | null>(null);
  const username = typedName ?? linked?.[site] ?? "";
  const [count, setCount] = useState<(typeof COUNTS)[number]>(wants20 ? 20 : 10);
  // The page is kept when it is left, so the homepage button has to change the choice here.
  const [seen20, setSeen20] = useState(wants20);
  if (wants20 !== seen20) {
    setSeen20(wants20);
    if (wants20) setCount(20);
  }
  const [depthId, setDepthId] = useState<(typeof DEPTHS)[number]["id"]>("fast");
  const [run, setRun] = useState<Run>({ kind: "idle" });
  const [games, setGames] = useState<PlayerGame[]>([]);
  const [player, setPlayer] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    startAccount();
    loadBook().catch(() => undefined);
    return () => ctrl.current?.abort();
  }, []);

  const insights = useMemo(() => (games.length ? buildInsights(games) : null), [games]);
  const busy = run.kind === "fetching" || run.kind === "analysing";

  const start = async () => {
    const name = username.trim();
    const eng = engine.engineRef.current;
    if (!name || !eng) return;
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    // Stopped, or the page was left: free the form again. Finished games are kept for the next run.
    const stopped = () => {
      if (ctrl.current === c) setRun({ kind: "done", skipped: 0 });
    };
    const depth = DEPTHS.find((d) => d.id === depthId)!.depth;
    setGames([]);
    setPlayer(name);
    setRun({ kind: "fetching" });

    let list: OnlineGame[];
    try {
      // Fetch extra: aborted and very short games are skipped.
      list = site === "chesscom" ? await fetchChessComGames(name, count + 10) : await fetchLichessGames(name, count + 10, { clocks: true, opening: true });
    } catch (e) {
      setRun({ kind: "error", text: (e as Error).message || "Could not reach the server." });
      return;
    }
    const picked = candidates(list, name).slice(0, count);
    if (!picked.length) {
      setRun({ kind: "error", text: "No finished standard games found for this player." });
      return;
    }

    // Book moves and opening names need the opening book; without it the report still works.
    const book: OpeningBook = await loadBook().catch(() => EMPTY_BOOK);
    const done: PlayerGame[] = [];
    let skipped = 0;
    // Lets /admin show who has seen their report.
    const record = reportRecorder({ runId: crypto.randomUUID(), site, username: name, requested: count });
    for (let i = 0; i < picked.length; i++) {
      if (c.signal.aborted) return stopped();
      const { online, color, parsed } = picked[i];
      const label = `${online.white} vs ${online.black}`;
      const id = gameId(parsed.startFen, parsed.sans, parsed.headers);
      let game = cachedGame(id, color, depth);
      if (!game) {
        setRun({ kind: "analysing", game: i + 1, total: picked.length, done: 0, moves: parsed.sans.length + 1, label });
        const review = await runReview(eng, parsed.startFen, parsed.sans, book, {
          depth,
          ratings: { w: online.whiteRating ?? null, b: online.blackRating ?? null },
          signal: c.signal,
          onProgress: (d, t) => setRun({ kind: "analysing", game: i + 1, total: picked.length, done: d, moves: t, label }),
        }).catch(() => null);
        if (c.signal.aborted) return stopped();
        game = review ? summariseGame(parsed, review, color, { pgn: online.pgn, url: online.url, date: online.date, speed: online.speed }) : null;
        if (game) {
          saveGame(game, depth);
          void recordAnalysis(parsed.startFen, parsed.sans);
        }
      }
      if (game) {
        done.push(game);
        // The report fills in game by game.
        setGames([...done]);
        void record(done.length, false);
      } else skipped++;
    }
    if (done.length) void record(done.length, true);
    setRun({ kind: "done", skipped });
  };

  const cancel = () => {
    ctrl.current?.abort();
    setRun({ kind: "done", skipped: 0 });
  };

  if (!canAnalyse) {
    return (
      <div className="glass mx-auto max-w-xl space-y-4 rounded-2xl p-6 text-center" data-testid="report-signin">
        {account.status === "loading" ? (
          <p className="text-sm text-fog-300">Checking sign-in…</p>
        ) : (
          <>
            <p className="text-fog-100">Sign in to get your report. It&apos;s free.</p>
            <LinkButton href={`/login?next=${encodeURIComponent(wants20 ? "/report?games=20" : "/report")}`} className="w-full">Sign in</LinkButton>
          </>
        )}
      </div>
    );
  }

  const pct =
    run.kind === "analysing" ? Math.round(((run.game - 1 + run.done / Math.max(1, run.moves)) / run.total) * 100) : 0;

  return (
    <div className="space-y-8">
      <form
        className="glass space-y-4 rounded-2xl p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) start();
        }}
      >
        <div className="grid gap-4 md:grid-cols-[auto_1fr_auto_auto] md:items-end">
          <div>
            <p className="mb-1.5 text-xs text-fog-400">Site</p>
            <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs">
              {(["chesscom", "lichess"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSite(id)}
                  disabled={busy}
                  className={`rounded-md px-3 py-1.5 font-semibold ${site === id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
                >
                  {id === "chesscom" ? "Chess.com" : "Lichess"}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs text-fog-400">Username</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your username" className={`${inputClass} w-full`} disabled={busy} data-testid="report-username" />
          </label>
          <div>
            <p className="mb-1.5 text-xs text-fog-400">Games</p>
            <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs">
              {COUNTS.map((n) => (
                <button key={n} type="button" disabled={busy} onClick={() => setCount(n)} className={`rounded-md px-3 py-1.5 font-semibold ${count === n ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}>
                  Last {n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-fog-400">Depth</p>
            <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs">
              {DEPTHS.map((d) => (
                <button key={d.id} type="button" disabled={busy} title={d.hint} onClick={() => setDepthId(d.id)} className={`rounded-md px-3 py-1.5 font-semibold ${depthId === d.id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {run.kind === "analysing" || run.kind === "fetching" ? (
          <div className="space-y-2" data-testid="report-progress">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-fog-200">
                {run.kind === "fetching" ? "Fetching games…" : `Analysing game ${run.game} of ${run.total} · ${run.label}`}
              </span>
              <span className="font-mono text-fog-400">{pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink-900">
              <div className="h-full rounded-full bg-gradient-to-r from-azure-600 to-azure-400 transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-fog-500">Keep this tab open. The report updates after each game.</p>
              <Button type="button" variant="ghost" size="sm" onClick={cancel}>Stop</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!username.trim() || engine.status !== "ready"} data-testid="report-start">
              {engine.status === "loading" ? "Loading engine…" : engine.status === "error" ? "Engine unavailable" : `Analyse my last ${count} games`}
            </Button>
            <p className="text-xs text-fog-500">
              Stockfish runs in your browser. Games analysed before are reused, so the next report is quicker.
            </p>
          </div>
        )}
        {run.kind === "error" && <p className="text-sm text-danger">{run.text}</p>}
        {run.kind === "done" && run.skipped > 0 && <p className="text-xs text-fog-500">{run.skipped} game(s) couldn&apos;t be analysed and were left out.</p>}
      </form>

      {insights && <InsightsView insights={insights} player={player} partial={busy} />}
    </div>
  );
}
