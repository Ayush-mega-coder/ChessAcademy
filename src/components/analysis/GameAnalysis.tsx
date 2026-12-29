"use client";

import Link from "next/link";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { Chess, type Color } from "chess.js";
import type { Arrow } from "react-chessboard";
import { ChessBoard } from "@/components/board/ChessBoard";
import { Button, LinkButton } from "@/components/ui/Button";
import { startAccount, useAccount } from "@/lib/account/account";
import { ANALYSIS_NEEDS_SIGN_IN } from "@/lib/features";
import { saveAnalysedGame, type SavedGame } from "@/lib/account/savedGames";
import { recordAnalysis, savePendingGame, takePendingGame } from "@/lib/analysis/session";
import { useEngine } from "@/lib/engine/useEngine";
import { START_FEN, describeStatus, getStatus, type MoveInput } from "@/lib/chess/moves";
import { EMPTY_BOOK, loadBook, type OpeningBook } from "@/lib/analysis/book";
import { CLASS_INFO, formatScore, winFor, winSlope, type MoveClass, type PositionAnalysis, type Score } from "@/lib/analysis/classify";
import { analysePosition, runReview, type GameReview } from "@/lib/analysis/review";
import type { ParsedGame } from "@/lib/analysis/pgn";
import { useAnalysisGame } from "./useAnalysisGame";
import { useLiveAnalysis } from "./useLiveAnalysis";
import { EvalBar } from "./EvalBar";
import { MoveBadge } from "./MoveBadge";
import { ReviewMoveList } from "./ReviewMoveList";
import { ReportCard } from "./ReportCard";
import { ImportPanel } from "./ImportPanel";
import { SavedGames } from "./SavedGames";

const DEPTHS = [
  { id: "fast", label: "Fast", depth: 10 },
  { id: "standard", label: "Standard", depth: 14 },
  { id: "deep", label: "Deep", depth: 18 },
] as const;

const KEY_MISTAKES = new Set<MoveClass>(["inaccuracy", "mistake", "miss", "blunder"]);
const RETRYABLE = KEY_MISTAKES;
const ARROW_BEST = "rgba(74, 222, 128, 0.85)";
const ARROW_ENGINE = "rgba(110, 157, 255, 0.75)";

function pvToSans(fen: string, pv: string[], max = 12): string[] {
  const g = new Chess(fen);
  const out: string[] = [];
  for (const uci of pv.slice(0, max)) {
    try {
      out.push(g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
    } catch {
      break;
    }
  }
  return out;
}

function formatLine(fen: string, sans: string[]): string {
  const [, turn, , , , full] = fen.split(" ");
  let no = Number(full ?? 1);
  let white = turn === "w";
  return sans
    .map((san, i) => {
      const s = white ? `${no}. ${san}` : i === 0 ? `${no}… ${san}` : san;
      if (!white) no++;
      white = !white;
      return s;
    })
    .join(" ");
}

/** Rating from a PGN header ("819"; "?" and "-" mean unknown). */
const ratingOf = (elo: string | undefined) => (elo && /^\d{3,4}$/.test(elo) ? Number(elo) : null);

const arrowOf = (uci: string, color: string): Arrow => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });

type Retry = {
  index: number;
  tried: { fen: string; from: string; to: string; san: string } | null;
  verdict: "waiting" | "checking" | "right" | "close" | "wrong";
  reveal: boolean;
};

function ScoreChip({ score }: { score: Score }) {
  const whiteBetter = "mate" in score ? score.winner === "w" : score.cp >= 0;
  return (
    <span
      className={`inline-block min-w-[3.25rem] rounded px-1.5 py-0.5 text-center font-mono text-xs font-bold ${whiteBetter ? "bg-[#eef1f6] text-ink-900" : "bg-ink-950 text-fog-50 ring-1 ring-white/15"}`}
    >
      {formatScore(score)}
    </span>
  );
}

export function GameAnalysis() {
  const g = useAnalysisGame();
  const account = useAccount();
  // Open to everyone unless ANALYSIS_NEEDS_SIGN_IN is on (src/lib/features.ts). Copies of the site
  // without accounts set up (local development) are always open.
  const canAnalyse = !ANALYSIS_NEEDS_SIGN_IN || account.status === "signed-in" || account.status === "disabled";
  const liveEngine = useEngine();
  const reviewEngine = useEngine();
  const [book, setBook] = useState<OpeningBook>(EMPTY_BOOK);
  const [bookTried, setBookTried] = useState(false);
  // The game to report on as soon as the engine is ready ("Analyse game" on another page).
  const [autoGame, setAutoGame] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [engineOn, setEngineOn] = useState(true);
  const [lineCount, setLineCount] = useState(3);
  const [showArrows, setShowArrows] = useState(true);
  const [depthId, setDepthId] = useState<(typeof DEPTHS)[number]["id"]>("standard");
  const [review, setReview] = useState<{ key: string; data: GameReview } | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [retry, setRetry] = useState<Retry | null>(null);
  const [save, setSave] = useState<{ key: string; state: "saving" | "saved" | "error"; message?: string } | null>(null);
  const [savedVersion, setSavedVersion] = useState(0);
  const reviewCtrl = useRef<AbortController | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadBook()
      .then(setBook)
      .catch(() => undefined)
      .finally(() => setBookTried(true));
    return () => reviewCtrl.current?.abort();
  }, []);

  // Back from signing in: put the game they had loaded back on the board.
  const loadSaved = g.load;
  useEffect(() => {
    startAccount();
    const saved = takePendingGame();
    if (!saved) return;
    queueMicrotask(() => {
      try {
        const c = new Chess(saved.startFen);
        for (const san of saved.sans) c.move(san);
      } catch {
        return;
      }
      loadSaved(saved.startFen, saved.sans, saved.headers ?? {}, saved.locked);
      setOrientation(saved.orientation === "black" ? "black" : "white");
      if (saved.analyse) setAutoGame(`${saved.startFen}|${saved.sans.join(" ")}`);
    });
  }, [loadSaved]);

  const keepGame = () => {
    if (g.main.length || g.startFen !== START_FEN) savePendingGame({ startFen: g.startFen, sans: g.main, headers: g.headers, locked: g.locked, orientation });
  };

  const gameKey = `${g.gameId}|${g.startFen}|${g.main.join(" ")}`;
  const rv = canAnalyse && review && review.key === gameKey ? review.data : null;
  const reviewing = progress !== null;
  const saveState = save?.key === gameKey ? save : null;

  const saveGame = async () => {
    const key = gameKey;
    setSave({ key, state: "saving" });
    const { error } = await saveAnalysedGame({ startFen: g.startFen, sans: g.main, headers: g.headers });
    setSave(error ? { key, state: "error", message: error } : { key, state: "saved" });
    if (!error) setSavedVersion((v) => v + 1);
  };

  const openSaved = (game: SavedGame) => {
    cancelReview();
    setRetry(null);
    g.load(game.start_fen, game.moves.split(" "), game.headers, true);
  };

  // ----- Current position -------------------------------------------------
  const mainPly = g.cursor.line === "main" ? g.cursor.ply : -1;
  const reviewed = rv && mainPly > 0 ? rv.moves[mainPly - 1] : null;
  const retryMove = retry && rv ? rv.moves[retry.index] : null;
  const retryFenBefore = retry ? g.mainFens[retry.index] : null;
  const boardFen = retry ? (retry.tried?.fen ?? retryFenBefore!) : g.fen;

  const live = useLiveAnalysis(liveEngine.engineRef, liveEngine.status === "ready", boardFen, {
    enabled: canAnalyse && engineOn && !reviewing && (!retry || retry.reveal),
    lines: lineCount,
    depth: 20,
  });

  const evalScore: Score | null = useMemo(() => {
    const reviewPos: PositionAnalysis | null = rv && mainPly >= 0 && !retry ? rv.positions[mainPly] : null;
    if (live && (!reviewPos || live.depth >= reviewPos.depth)) return live.score;
    return reviewPos?.score ?? live?.score ?? null;
  }, [rv, mainPly, live, retry]);

  // Opening name along the line being shown.
  const openingName = useMemo(() => {
    const fens = g.inVariation
      ? [...g.mainFens.slice(0, g.variation!.from + 1), ...g.variationFens.slice(1, g.cursor.ply + 1)]
      : g.mainFens.slice(0, g.cursor.ply + 1);
    let name: string | null = null;
    for (const f of fens.slice(1)) {
      const hit = book.lookup(f);
      if (hit === null) break;
      if (hit) name = hit;
    }
    return name;
  }, [book, g.inVariation, g.mainFens, g.variationFens, g.variation, g.cursor.ply]);

  const status = getStatus(new Chess(boardFen));
  const terminal = status.kind === "checkmate" || status.kind === "stalemate" || status.kind === "draw";

  // ----- Actions ----------------------------------------------------------
  const startReview = async () => {
    const engine = reviewEngine.engineRef.current;
    if (!canAnalyse || !engine || !g.main.length) return;
    reviewCtrl.current?.abort();
    const ctrl = new AbortController();
    reviewCtrl.current = ctrl;
    const key = gameKey;
    setReviewError(null);
    setRetry(null);
    setProgress({ done: 0, total: g.main.length + 1 });
    g.lock();
    try {
      const depth = DEPTHS.find((d) => d.id === depthId)!.depth;
      const data = await runReview(engine, g.startFen, g.main, book, {
        depth,
        ratings: { w: ratingOf(g.headers.WhiteElo), b: ratingOf(g.headers.BlackElo) },
        signal: ctrl.signal,
        onProgress: (done, total) => {
          if (!ctrl.signal.aborted) setProgress({ done, total });
        },
      });
      if (data && !ctrl.signal.aborted) {
        setReview({ key, data });
        void recordAnalysis(g.startFen, g.main);
        g.goTo(0);
        // Phones: bring the board (with the move explanation under it) into view.
        if (window.matchMedia("(max-width: 1023px)").matches) {
          requestAnimationFrame(() => boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
        }
      }
    } catch {
      setReviewError("The engine stopped unexpectedly. Reload the page and try again.");
    } finally {
      if (reviewCtrl.current === ctrl) setProgress(null);
    }
  };

  const autoReady = autoGame !== null && canAnalyse && bookTried && reviewEngine.status === "ready" && autoGame === `${g.startFen}|${g.main.join(" ")}`;
  const autoStart = useEffectEvent(() => {
    setAutoGame(null);
    void startReview();
  });
  useEffect(() => {
    if (autoReady) queueMicrotask(autoStart);
  }, [autoReady]);

  const cancelReview = () => {
    setAutoGame(null);
    reviewCtrl.current?.abort();
    reviewEngine.engineRef.current?.stop();
    setProgress(null);
  };

  const loadGame = (game: ParsedGame, color?: Color) => {
    cancelReview();
    setRetry(null);
    g.load(game.startFen, game.sans, game.headers);
    const hero = color ? (color === "w" ? "white" : "black") : game.headers.Black && /\b(you|me)\b/i.test(game.headers.Black) ? "black" : "white";
    setOrientation(hero);
  };

  const loadFen = (fen: string): string | null => {
    try {
      const c = new Chess(fen.trim());
      cancelReview();
      setRetry(null);
      g.load(c.fen(), [], {}, false);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  };

  const nextKeyMove = useCallback(
    (color: Color) => {
      if (!rv) return;
      const from = mainPly > 0 ? mainPly : 0;
      const list = rv.moves.filter((m) => m.color === color && KEY_MISTAKES.has(m.cls));
      const next = list.find((m) => m.index + 1 > from) ?? list[0];
      if (next) {
        setRetry(null);
        g.goTo(next.index + 1);
      }
    },
    [rv, mainPly, g],
  );

  const startRetry = (index: number) => setRetry({ index, tried: null, verdict: "waiting", reveal: false });

  const onRetryMove = (input: MoveInput): boolean => {
    if (!retry || !retryMove || !retryFenBefore || retry.tried) return false;
    const c = new Chess(retryFenBefore);
    let move;
    try {
      move = c.move(input);
    } catch {
      return false;
    }
    const uci = `${move.from}${move.to}${move.promotion ?? ""}`;
    const tried = { fen: c.fen(), from: move.from, to: move.to, san: move.san };
    if (uci === retryMove.bestUci) {
      setRetry({ ...retry, tried, verdict: "right" });
      return true;
    }
    if (uci === retryMove.uci) {
      setRetry({ ...retry, tried, verdict: "wrong" });
      return true;
    }
    setRetry({ ...retry, tried, verdict: "checking" });
    const engine = liveEngine.engineRef.current;
    if (!engine) return true;
    const depth = Math.min(14, rv?.depth ?? 12);
    analysePosition(engine, tried.fen, { depth, multipv: 1 }).then((a) => {
      // The page was left before the engine answered: let the player try again.
      if (!a.lines.length && a.depth !== 99) {
        setRetry((r) => (r && r.tried?.fen === tried.fen ? { ...r, tried: null, verdict: "waiting" } : r));
        return;
      }
      const loss = retryMove.winBefore - winFor(a.score, move.color, winSlope(rv?.ratings[move.color]));
      setRetry((r) =>
        r && r.tried?.fen === tried.fen ? { ...r, verdict: loss <= 2 ? "right" : loss <= 6 ? "close" : "wrong" } : r,
      );
    });
    return true;
  };

  const onBoardMove = (m: MoveInput): boolean => {
    if (retry) return onRetryMove(m);
    return g.makeMove(m) !== null;
  };

  const playBestLine = (ply: number) => {
    if (!rv) return;
    const pos = rv.positions[ply];
    const fen = g.mainFens[ply];
    const line = pos.lines[0];
    if (!line) return;
    setRetry(null);
    g.playLine(fen, pvToSans(fen, line.pv, 10));
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") g.step(-1);
      else if (e.key === "ArrowRight") g.step(1);
      else if (e.key === "Home" || e.key === "ArrowUp") g.toStart();
      else if (e.key === "End" || e.key === "ArrowDown") g.toEnd();
      else if (e.key === "f") setOrientation((o) => (o === "white" ? "black" : "white"));
      else return;
      e.preventDefault();
      setRetry(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [g]);

  // ----- Board decorations -----------------------------------------------
  const arrows: Arrow[] = [];
  let badge: { square: string; node: ReactNode } | null = null;
  if (retry) {
    if (retry.reveal && retryMove?.bestUci) arrows.push(arrowOf(retryMove.bestUci, ARROW_BEST));
  } else {
    if (reviewed) {
      badge = { square: reviewed.uci.slice(2, 4), node: <MoveBadge cls={reviewed.cls} className="h-full w-full" /> };
      const goodEnough = ["best", "brilliant", "great", "book", "forced"].includes(reviewed.cls);
      if (!goodEnough && reviewed.bestUci && showArrows) arrows.push(arrowOf(reviewed.bestUci, ARROW_BEST));
    }
    if (showArrows && engineOn && live?.lines[0] && !reviewed) arrows.push(arrowOf(live.lines[0].uci, ARROW_ENGINE));
  }

  const lastMove = retry
    ? retry.tried
      ? { from: retry.tried.from, to: retry.tried.to }
      : null
    : g.lastMove
      ? { from: g.lastMove.from, to: g.lastMove.to }
      : null;

  const pgn = useMemo(() => {
    const c = new Chess(g.startFen);
    for (const [k, v] of Object.entries(g.headers)) c.setHeader(k, v);
    for (const san of g.main) c.move(san);
    return c.pgn();
  }, [g.startFen, g.headers, g.main]);

  const names = {
    white: g.headers.White && g.headers.White !== "?" ? g.headers.White : "White",
    black: g.headers.Black && g.headers.Black !== "?" ? g.headers.Black : "Black",
    whiteElo: g.headers.WhiteElo && g.headers.WhiteElo !== "?" ? g.headers.WhiteElo : undefined,
    blackElo: g.headers.BlackElo && g.headers.BlackElo !== "?" ? g.headers.BlackElo : undefined,
  };
  const playerStrip = (color: "white" | "black") => {
    const acc = rv ? (color === "white" ? rv.white.accuracy : rv.black.accuracy) : null;
    return (
      <div className="flex items-center justify-between gap-2 px-1 py-1.5 text-sm">
        <span className="flex min-w-0 items-center gap-2">
          <span className={`h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-white/20 ${color === "white" ? "bg-[#eef1f6]" : "bg-ink-950"}`} />
          <span className="truncate font-medium text-fog-100">{names[color]}</span>
          {names[`${color}Elo`] && <span className="text-fog-500">({names[`${color}Elo`]})</span>}
        </span>
        {acc !== null && <span className="font-mono text-xs text-fog-300">{acc.toFixed(1)}%</span>}
      </div>
    );
  };

  const top = orientation === "white" ? "black" : "white";
  const bottom = orientation;

  // ----- Coach text for the current move ----------------------------------
  const coach = (() => {
    if (!reviewed || retry) return null;
    const info = CLASS_INFO[reviewed.cls];
    const me = reviewed.color;
    const notes: string[] = [];
    const mateBefore = "mate" in reviewed.scoreBefore && reviewed.scoreBefore.winner === me;
    const mateAfter = "mate" in reviewed.scoreAfter && reviewed.scoreAfter.winner === me;
    const allowsMate = "mate" in reviewed.scoreAfter && reviewed.scoreAfter.winner !== me && !("mate" in reviewed.scoreBefore && reviewed.scoreBefore.winner !== me);
    if (reviewed.cls === "book" && reviewed.opening) notes.push(reviewed.opening.replace(/^[A-E]\d\d /, ""));
    if (reviewed.cls === "brilliant") notes.push("A strong sacrifice — the material comes back with interest.");
    if (reviewed.cls === "great") notes.push("The only move that keeps the advantage.");
    if (reviewed.cls === "miss") notes.push("Your opponent's last move gave you a chance, and this let it go.");
    if (mateBefore && !mateAfter && reviewed.cls !== "book") notes.push("There was a forced mate here.");
    if (allowsMate) notes.push("This allows a forced mate.");
    const showBest = !["best", "brilliant", "great", "book", "forced"].includes(reviewed.cls) && reviewed.bestSan;
    return { info, notes, showBest };
  })();

  const liveLines = live?.lines.map((l) => ({ score: l.score, sans: pvToSans(boardFen, l.pv, 14) })) ?? [];
  const pct = progress ? Math.round((progress.done / progress.total) * 100) : 0;

  // A game played on this board gets its button right under the board; an imported one next to the import box.
  const playedHere = Object.keys(g.headers).length === 0;
  const reviewCta = g.main.length > 0 && !rv ? (
    <div className="space-y-3" data-testid="review-cta">
      {!canAnalyse ? (
        account.status === "loading" ? (
          <Button className="w-full" disabled>Checking sign-in…</Button>
        ) : (
          <>
            <p className="text-sm text-fog-200">Sign in to analyse this game. It&apos;s free, and your game will be waiting here.</p>
            <LinkButton href="/login?next=/board" className="w-full" onClick={keepGame} data-testid="sign-in-to-analyse">Sign in to analyse</LinkButton>
          </>
        )
      ) : reviewing ? (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="text-fog-200">Analysing move {Math.max(0, progress.done - 1)} of {progress.total - 1}…</span>
            <span className="font-mono text-fog-400">{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-900">
            <div className="h-full rounded-full bg-gradient-to-r from-azure-600 to-azure-400 transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
          <Button variant="ghost" size="sm" onClick={cancelReview}>Cancel</Button>
        </>
      ) : (
        <>
          <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs" role="radiogroup" aria-label="Analysis depth">
            {DEPTHS.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={depthId === d.id}
                onClick={() => setDepthId(d.id)}
                className={`flex-1 rounded-md px-2 py-1.5 font-semibold ${depthId === d.id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <Button className="w-full" onClick={startReview} disabled={reviewEngine.status !== "ready"} data-testid="start-review">
            {reviewEngine.status === "loading" ? "Loading engine…" : reviewEngine.status === "error" ? "Engine unavailable" : playedHere ? "Analyse my game" : "Analyse game"}
          </Button>
          {reviewError && <p className="text-xs text-danger">{reviewError}</p>}
        </>
      )}
    </div>
  ) : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
      {/* Load a game, then analyse it: always first on phones, also after the report is ready */}
      <div className="flex flex-col gap-5 max-lg:order-1 lg:col-start-2 lg:row-start-1">
        <ImportPanel fen={boardFen} pgn={pgn} onLoadGame={loadGame} onLoadFen={loadFen}>
          {!playedHere && reviewCta && <div className="border-t border-white/5 pt-4">{reviewCta}</div>}
          {g.main.length > 0 && account.status === "signed-in" && (
            <div className="space-y-2">
              <Button variant="secondary" className="w-full" onClick={saveGame} disabled={saveState?.state === "saving" || saveState?.state === "saved"} data-testid="save-game">
                {saveState?.state === "saving" ? "Saving…" : saveState?.state === "saved" ? "Saved ✓" : "Save game"}
              </Button>
              {saveState?.state === "error" && <p className="text-xs text-danger">{saveState.message}</p>}
            </div>
          )}
          {g.main.length > 0 && canAnalyse && account.status === "signed-out" && !reviewing && (
            <LinkButton href="/login?next=/board" variant="secondary" className="w-full" onClick={keepGame} data-testid="sign-in-to-save">
              Sign in to save this game
            </LinkButton>
          )}
        </ImportPanel>
        {account.status === "signed-in" && <SavedGames version={savedVersion} onOpen={openSaved} />}
      </div>

      {/* Board column */}
      <div className="mx-auto w-full max-w-[min(720px,calc(100svh-8rem))] max-lg:contents lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <div ref={boardRef} className="mx-auto w-full max-w-[min(720px,calc(100svh-8rem))] scroll-mt-16 max-lg:order-2">
        {playerStrip(top)}
        <div className="flex gap-2">
          <div className="w-5 shrink-0 sm:w-6">
            <EvalBar score={evalScore} orientation={orientation} />
          </div>
          <div className="min-w-0 flex-1">
            <ChessBoard
              id="analysis"
              fen={boardFen}
              orientation={orientation}
              lastMove={lastMove}
              onMove={onBoardMove}
              arrows={arrows}
              badge={badge}
              interactive={!retry || !retry.tried}
            />
          </div>
        </div>
        {playerStrip(bottom)}
        </div>

        <div className="flex flex-wrap items-center gap-2 max-lg:order-3 lg:mt-3">
          <div className="flex gap-1">
            <Button variant="secondary" size="sm" onClick={() => { setRetry(null); g.toStart(); }} aria-label="First move" data-testid="restart">⏮</Button>
            <Button variant="secondary" size="sm" onClick={() => { setRetry(null); g.step(-1); }} aria-label="Previous move" data-testid="prev">◀</Button>
            <Button variant="secondary" size="sm" onClick={() => { setRetry(null); g.step(1); }} aria-label="Next move" data-testid="next">▶</Button>
            <Button variant="secondary" size="sm" onClick={() => { setRetry(null); g.toEnd(); }} aria-label="Last move" data-testid="end">⏭</Button>
          </div>
          <Button variant="secondary" size="sm" onClick={() => { setRetry(null); g.undo(); }} disabled={!g.main.length && !g.variation} data-testid="undo">
            Undo
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))} data-testid="flip">
            Flip
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              cancelReview();
              setRetry(null);
              g.load(START_FEN, [], {}, false);
            }}
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New board</span>
          </Button>
        </div>
        {playedHere && reviewCta && <div className="glass rounded-2xl p-4 max-lg:order-3 lg:mt-3">{reviewCta}</div>}
      </div>

      {/* Side panel */}
      <aside className="max-lg:contents lg:col-start-2 lg:row-start-2 lg:flex lg:flex-col lg:gap-5">
        {rv && <div className="max-lg:order-5"><ReportCard review={rv} names={names} ply={mainPly >= 0 ? mainPly : 0} onSelect={(p) => { setRetry(null); g.goTo(p); }} onNextKeyMove={nextKeyMove} /></div>}
        {rv && account.status === "signed-out" && (
          <div className="glass rounded-2xl p-5 max-lg:order-5" data-testid="report-invite">
            <p className="font-semibold text-fog-50">Which mistakes do you keep repeating?</p>
            <p className="mt-1 text-sm text-fog-300">Get a report on your last 10 or 20 games. It&apos;s free with an account.</p>
            <LinkButton href="/login?next=/report" className="mt-4 w-full" onClick={keepGame}>Sign in for my report</LinkButton>
          </div>
        )}

        {/* Current move / status — right under the board on phones, so board and explanation fit on one screen */}
        <div className="glass rounded-2xl p-4 max-lg:order-4 lg:p-5">
          <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
            <span
              className={`font-semibold uppercase tracking-[0.18em] ${terminal ? "text-gold" : status.kind === "check" ? "text-danger" : "text-fog-400"}`}
              data-testid="status"
              aria-live="polite"
            >
              {describeStatus(status)}
            </span>
            {openingName && !retry && <span className="text-sm text-fog-300" data-testid="opening-name">{openingName.replace(/^[A-E]\d\d /, "")}</span>}
          </p>

          {coach && reviewed && (
            <div className="mt-2 space-y-1.5" data-testid="coach">
              <div className="flex items-center gap-2.5">
                <MoveBadge cls={reviewed.cls} className="h-7 w-7 shrink-0" />
                <p className="min-w-0 text-base font-semibold" style={{ color: coach.info.color }}>
                  {reviewed.san} {coach.info.text}
                </p>
                <span className="ml-auto"><ScoreChip score={reviewed.scoreAfter} /></span>
              </div>
              {coach.notes.map((n) => (
                <p key={n} className="text-sm text-fog-300">{n}</p>
              ))}
              <p className="text-sm text-fog-200">
                {coach.showBest && (
                  <>
                    Best was <span className="font-mono font-semibold" style={{ color: CLASS_INFO.best.color }}>{reviewed.bestSan}</span>
                    <span className="text-fog-500"> · </span>
                  </>
                )}
                <span className="text-xs text-fog-500">
                  Win chance {Math.round(reviewed.winBefore)}% → {Math.round(reviewed.winAfter)}% · accuracy {reviewed.accuracy.toFixed(0)}
                </span>
              </p>
              {(coach.showBest || RETRYABLE.has(reviewed.cls)) && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {coach.showBest && (
                    <Button size="sm" variant="secondary" onClick={() => playBestLine(reviewed.index)}>Show best line</Button>
                  )}
                  {RETRYABLE.has(reviewed.cls) && (
                    <Button size="sm" onClick={() => startRetry(reviewed.index)} data-testid="retry">Retry</Button>
                  )}
                </div>
              )}
            </div>
          )}

          {retry && retryMove && (
            <div className="mt-3 space-y-3" data-testid="retry-panel">
              <p className="text-base font-semibold text-fog-50">
                Find a better move than <span className="font-mono">{retryMove.san}</span> for {retryMove.color === "w" ? "White" : "Black"}.
              </p>
              {retry.verdict === "checking" && <p className="text-sm text-fog-300">Checking {retry.tried?.san}…</p>}
              {retry.verdict === "right" && (
                <p className="text-sm font-semibold" style={{ color: CLASS_INFO.best.color }}>
                  {retry.tried?.san} — {retry.tried?.san === retryMove.bestSan ? "that's the best move!" : "excellent, that works just as well."}
                </p>
              )}
              {retry.verdict === "close" && (
                <p className="text-sm font-semibold" style={{ color: CLASS_INFO.good.color }}>
                  {retry.tried?.san} is better, but there&apos;s an even stronger move.
                </p>
              )}
              {retry.verdict === "wrong" && (
                <p className="text-sm font-semibold" style={{ color: CLASS_INFO.mistake.color }}>
                  {retry.tried?.san === retryMove.san ? "That's the move you played — try something else." : `${retry.tried?.san} isn't it.`}
                </p>
              )}
              {retry.reveal && retryMove.bestSan && (
                <p className="text-sm text-fog-200">
                  Answer: <span className="font-mono font-semibold" style={{ color: CLASS_INFO.best.color }}>{retryMove.bestSan}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {retry.tried && retry.verdict !== "checking" && (
                  <Button size="sm" variant="secondary" onClick={() => setRetry({ ...retry, tried: null, verdict: "waiting" })}>Try again</Button>
                )}
                {!retry.reveal && <Button size="sm" variant="secondary" onClick={() => setRetry({ ...retry, reveal: true })}>Show answer</Button>}
                <Button size="sm" variant="ghost" onClick={() => setRetry(null)}>Done</Button>
              </div>
            </div>
          )}

          {!coach && !retry && g.inVariation && (
            <div className="mt-3 flex items-center justify-between gap-2 text-sm text-fog-300">
              <span>Exploring a variation.</span>
              <Button size="sm" variant="secondary" onClick={g.exitVariation}>Back to game</Button>
            </div>
          )}
        </div>

        {/* Engine lines */}
        <div className="glass rounded-2xl p-5 max-lg:order-6">
          <div className="flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">
              <input type="checkbox" checked={engineOn} onChange={(e) => setEngineOn(e.target.checked)} className="accent-azure-500" data-testid="engine-toggle" />
              Engine
            </label>
            <div className="flex items-center gap-3 text-[11px] text-fog-500">
              {engineOn && live && <span data-testid="engine-depth">depth {live.depth === 99 ? "—" : live.depth}</span>}
              <select
                value={lineCount}
                onChange={(e) => setLineCount(Number(e.target.value))}
                className="rounded bg-ink-900/70 px-1.5 py-0.5 text-fog-300 ring-1 ring-white/10"
                aria-label="Number of engine lines"
              >
                {[1, 2, 3, 5].map((n) => (
                  <option key={n} value={n}>{n} line{n > 1 ? "s" : ""}</option>
                ))}
              </select>
              <label className="flex cursor-pointer items-center gap-1">
                <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} className="accent-azure-500" />
                arrows
              </label>
            </div>
          </div>
          {!canAnalyse && account.status === "signed-out" && (
            <p className="mt-3 text-sm text-fog-300" data-testid="engine-sign-in">
              <Link href="/login?next=/board" onClick={keepGame} className="text-azure-300 hover:text-azure-200">Sign in</Link> to see the engine&apos;s evaluation and best moves.
            </p>
          )}
          {canAnalyse && engineOn && (
            <div className="mt-3 space-y-1.5" data-testid="engine-lines">
              {liveEngine.status === "error" && <p className="text-sm text-danger">The engine could not start in this browser.</p>}
              {liveEngine.status === "loading" && <p className="text-sm text-fog-500">Loading Stockfish…</p>}
              {reviewing && <p className="text-sm text-fog-500">Paused while the report runs.</p>}
              {retry && !retry.reveal && <p className="text-sm text-fog-500">Hidden while you retry.</p>}
              {liveEngine.status === "ready" && !reviewing && (!retry || retry.reveal) && !live && !terminal && <p className="text-sm text-fog-500">Thinking…</p>}
              {terminal && <p className="text-sm text-fog-500">Game over.</p>}
              {!terminal &&
                liveLines.map((l, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => !retry && g.playLine(boardFen, l.sans)}
                    className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-white/5"
                    title="Play this line on the board"
                  >
                    <ScoreChip score={l.score} />
                    <span className="line-clamp-2 font-mono text-xs leading-5 text-fog-300">{formatLine(boardFen, l.sans)}</span>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Moves */}
        <div className="glass rounded-2xl p-5 max-lg:order-7">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Moves</p>
          <ReviewMoveList
            moves={g.mainMoves}
            review={rv?.moves ?? null}
            startFen={g.startFen}
            cursor={g.cursor}
            variation={g.variation}
            variationMoves={g.variationMoves}
            onSelect={(p) => { setRetry(null); g.goTo(p); }}
            onSelectVar={(p) => { setRetry(null); g.goToVar(p); }}
            onExitVariation={g.exitVariation}
          />
          {g.headers.Result && g.headers.Result !== "*" && (
            <p className="mt-2 text-center font-mono text-sm text-fog-400">{g.headers.Result}</p>
          )}
        </div>

        <p className="px-1 text-[11px] leading-relaxed text-fog-500 max-lg:order-9">
          Move labels use win-chance changes from Stockfish 19 running in your browser. Book moves come from the Lichess opening list (CC0). Labels are an estimate, not the same system as any other site.
        </p>
      </aside>
    </div>
  );
}

