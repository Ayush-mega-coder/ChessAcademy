"use client";

import { Activity, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Chess } from "chess.js";
import type { Arrow } from "react-chessboard";
import { ChessBoard } from "@/components/board/ChessBoard";
import { MoveList } from "@/components/board/MoveList";
import { MoveNav } from "@/components/board/MoveNav";
import { useMoveBrowser } from "@/components/board/useMoveBrowser";
import { usePremove } from "@/components/board/usePremove";
import { AnalyseGameButton } from "@/components/analysis/AnalyseGameButton";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { START_FEN, describeStatus, type MoveInput } from "@/lib/chess/moves";
import { ENGINE_LEVELS, getLevel, uciToMove, type EngineLevel } from "@/lib/engine/stockfish";
import { useEngine } from "@/lib/engine/useEngine";
import { useEngineGame } from "@/lib/engine/useEngineGame";
import { progressActions } from "@/lib/progress/useProgress";
import { accountActions, useAccount } from "@/lib/account/account";
import Link from "next/link";
import { useToday } from "@/lib/progress/useToday";
import { useElo } from "@/lib/rating/useElo";
import { computerGamePgn } from "@/lib/chess/computerPgn";
import type { GameResult } from "@/lib/progress/types";
import type { Achievement } from "@/lib/progress/achievements";
import { playSound } from "@/lib/sound/sounds";

type ColorChoice = "w" | "b" | "random";

interface Settings {
  level: EngineLevel;
  userColor: "w" | "b";
  startFen: string;
}

function validFen(fen: string): string | null {
  try {
    return new Chess(fen.trim()).fen();
  } catch {
    return null;
  }
}

/** Marks a running game in the address, so the browser's Back button returns to the level choice. */
const GAME_PARAM = "game";

function urlWithGame(on: boolean) {
  const url = new URL(window.location.href);
  if (on) url.searchParams.set(GAME_PARAM, "1");
  else url.searchParams.delete(GAME_PARAM);
  return `${url.pathname}${url.search}`;
}

export function PlayComputer() {
  const params = useSearchParams();
  const initialFen = params.get("fen");
  const [levelId, setLevelId] = useState(getLevel(params.get("level")).id);
  const [colorChoice, setColorChoice] = useState<ColorChoice>("w");
  const [fenText, setFenText] = useState(initialFen ?? "");
  const [showFen, setShowFen] = useState(Boolean(initialFen));
  const [fenError, setFenError] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [gameId, setGameId] = useState(0);
  const playing = settings !== null && params.has(GAME_PARAM);

  useEffect(() => {
    if (playing) document.getElementById("play-area")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [playing]);

  const start = (sameAs?: Settings) => {
    if (sameAs) {
      setSettings({ ...sameAs });
      setGameId((g) => g + 1);
      return;
    }
    let startFen = START_FEN;
    if (showFen && fenText.trim()) {
      const fen = validFen(fenText);
      if (!fen) {
        setFenError("That FEN isn't a legal position.");
        return;
      }
      startFen = fen;
    }
    setFenError(null);
    const userColor = colorChoice === "random" ? (Math.random() < 0.5 ? "w" : "b") : colorChoice;
    setSettings({ level: getLevel(levelId), userColor, startFen });
    setGameId((g) => g + 1);
    // After a refresh the address can already say "game"; don't add a second step for Back then.
    if (!params.has(GAME_PARAM)) window.history.pushState(null, "", urlWithGame(true));
  };

  const newGame = () => {
    setSettings(null);
    window.history.replaceState(null, "", urlWithGame(false));
  };

  const setup = (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.3fr_1fr]">
      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-fog-50">Choose your opponent</h2>
        <div className="mt-4 grid gap-2">
          {ENGINE_LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLevelId(l.id)}
              aria-pressed={levelId === l.id}
              data-testid={`level-${l.id}`}
              className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left ring-1 transition ${
                levelId === l.id ? "bg-azure-500/20 ring-azure-400/50" : "bg-ink-800/60 ring-white/10 hover:ring-azure-400/30"
              }`}
            >
              <span>
                <span className="block font-semibold text-fog-50">{l.label}</span>
                <span className="block text-xs text-fog-400">{l.description}</span>
              </span>
              <span className="shrink-0 rounded-lg bg-ink-900/70 px-2 py-1 font-mono text-xs text-fog-300">{l.elo}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="glass flex flex-col rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-fog-50">Play as</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              ["w", "White"],
              ["random", "Random"],
              ["b", "Black"],
            ] as const
          ).map(([c, label]) => (
            <button
              key={c}
              type="button"
              onClick={() => setColorChoice(c)}
              aria-pressed={colorChoice === c}
              className={`flex flex-col items-center gap-2 rounded-xl py-3 text-sm ring-1 transition ${
                colorChoice === c ? "bg-azure-500/20 text-fog-50 ring-azure-400/50" : "bg-ink-800/60 text-fog-300 ring-white/10 hover:ring-azure-400/30"
              }`}
            >
              <span
                className={`h-7 w-7 rounded-full ring-1 ring-white/30 ${
                  c === "w" ? "bg-white" : c === "b" ? "bg-ink-950" : "bg-gradient-to-r from-white from-50% to-ink-950 to-50%"
                }`}
              />
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="mt-5 self-start text-sm text-azure-300 hover:text-azure-200" onClick={() => setShowFen((v) => !v)}>
          {showFen ? "− Start from the normal position" : "+ Start from a custom position (FEN)"}
        </button>
        {showFen && (
          <div className="mt-2">
            <input
              value={fenText}
              onChange={(e) => setFenText(e.target.value)}
              placeholder="Paste a FEN, e.g. 8/8/8/4k3/8/8/8/3QK3 w - - 0 1"
              className="w-full rounded-lg bg-ink-900/80 px-3 py-2 font-mono text-xs text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400"
              aria-label="Starting position FEN"
            />
            {fenError && <p className="mt-1 text-xs text-danger">{fenError}</p>}
          </div>
        )}
        <Button size="lg" className="mt-6 w-full lg:mt-auto" onClick={() => start()} data-testid="play-start">
          <Icon name="play" className="h-5 w-5" /> Play {getLevel(levelId).label}
        </Button>
      </section>
    </div>
  );

  return (
    <>
      {!playing && setup}
      {/* Kept while hidden, so Forward resumes the game after an accidental Back. */}
      {settings && (
        <Activity mode={playing ? "visible" : "hidden"}>
          <GameView
            key={gameId}
            settings={settings}
            onRematch={() => start({ ...settings, userColor: settings.userColor === "w" ? "b" : "w" })}
            onNewGame={newGame}
          />
        </Activity>
      )}
    </>
  );
}

function GameView({ settings, onRematch, onNewGame }: { settings: Settings; onRematch: () => void; onNewGame: () => void }) {
  const { level, userColor, startFen } = settings;
  const { engineRef, status: engineStatus } = useEngine();
  const today = useToday();
  const account = useAccount();
  const { elo } = useElo();
  const [orientation, setOrientation] = useState<"white" | "black">(userColor === "w" ? "white" : "black");
  const [resigned, setResigned] = useState(false);
  const [hint, setHint] = useState<{ fen: string; arrow: Arrow } | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [takebacks, setTakebacks] = useState(0);
  const [outcome, setOutcome] = useState<{ result: GameResult; text: string; unlocked: Achievement[]; pgn: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const recorded = useRef(false);

  const chooseMove = useCallback(
    async (fen: string) => {
      const engine = engineRef.current;
      if (!engine) return null;
      if (level.randomness > 0 && Math.random() < level.randomness) {
        const moves = new Chess(fen).moves({ verbose: true });
        if (moves.length) {
          const m = moves[Math.floor(Math.random() * moves.length)];
          return `${m.from}${m.to}${m.promotion ?? ""}`;
        }
      }
      const res = await engine.search(fen, level.options);
      return res.bestMove;
    },
    [engineRef, level],
  );

  const g = useEngineGame({ startFen, userColor, chooseMove, enabled: engineStatus === "ready" && !resigned });
  const finished = g.over || resigned;

  // Game start chime; resignation gets the game-over sound (checkmate/draws are played by the board).
  useEffect(() => playSound("game-start"), []);
  useEffect(() => {
    if (resigned) playSound("game-end");
  }, [resigned]);

  // Record the result once.
  useEffect(() => {
    if (!finished || recorded.current) return;
    recorded.current = true;
    let result: GameResult;
    let text: string;
    if (resigned) {
      result = "loss";
      text = "You resigned.";
    } else if (g.status.kind === "checkmate") {
      result = g.game.turn() === userColor ? "loss" : "win";
      text = result === "win" ? "Checkmate — you win!" : "Checkmate. The computer wins this one.";
    } else {
      result = "draw";
      text = describeStatus(g.status);
    }
    const pgn = computerGamePgn({
      startFen,
      sans: g.sans,
      result,
      userColor,
      userName: account.profile?.display_name || account.profile?.username || "You",
      userElo: elo?.value,
      engineName: `Stockfish (${level.label})`,
      engineElo: level.elo,
      date: today ?? new Date().toISOString().slice(0, 10),
    });
    const res = progressActions.recordGame({
      result,
      level: level.id,
      color: userColor,
      moves: g.history.filter((m) => m.color === userColor).length,
      date: today ?? new Date().toISOString().slice(0, 10),
    });
    void accountActions.saveGame({
      result,
      userColor,
      opponent: `Stockfish (${level.label})`,
      startFen,
      pgn,
      moveCount: g.history.length,
    });
    queueMicrotask(() => setOutcome({ result, text, unlocked: res.unlocked, pgn }));
  }, [finished, resigned, g.status, g.game, g.history, g.sans, userColor, level.id, level.label, level.elo, startFen, today, account.profile, elo?.value]);

  const onMove = (input: MoveInput) => {
    const m = g.userMove(input);
    if (m) setHint(null);
    return m !== null;
  };

  const browser = useMoveBrowser(startFen, g.sans);
  const waiting = !finished && g.engineTurn;
  const { premove, setPremove } = usePremove({ ply: g.sans.length, waiting, myTurn: !finished && !g.engineTurn, play: onMove });

  const askHint = async () => {
    const engine = engineRef.current;
    if (!engine || g.engineTurn || finished) return;
    setHintLoading(true);
    const fen = g.fen;
    const res = await engine.search(fen, { skill: 20, depth: 14 });
    setHintLoading(false);
    if (res.bestMove) {
      const m = uciToMove(res.bestMove);
      setHint({ fen, arrow: { startSquare: m.from, endSquare: m.to, color: "rgba(242, 201, 76, 0.9)" } });
    }
  };

  const copyPgn = async () => {
    try {
      await navigator.clipboard.writeText(outcome?.pgn ?? g.game.pgn());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const startParts = startFen.split(" ");
  const engineName = `Stockfish · ${level.label}`;
  const arrows = hint && browser.live && hint.fen === g.fen ? [hint.arrow] : [];

  const playerBar = (who: "user" | "engine") => {
    const color = who === "user" ? userColor : userColor === "w" ? "b" : "w";
    const active = !finished && g.game.turn() === color;
    return (
      <div className={`flex items-center justify-between rounded-xl px-3 py-2 ring-1 transition ${active ? "bg-azure-500/15 ring-azure-400/40" : "bg-ink-800/60 ring-white/5"}`}>
        <span className="flex items-center gap-2 text-sm">
          <span className={`h-3.5 w-3.5 rounded-full ring-1 ring-white/30 ${color === "w" ? "bg-white" : "bg-ink-950"}`} />
          <span className="font-semibold text-fog-50">{who === "user" ? "You" : engineName}</span>
          {who === "engine" && <span className="font-mono text-xs text-fog-400">{level.elo}</span>}
        </span>
        {who === "engine" && (
          <span className="text-xs text-fog-400" data-testid="engine-status">
            {engineStatus === "loading" ? "Loading engine…" : engineStatus === "error" ? "Engine failed to load" : g.thinking ? "Thinking…" : ""}
          </span>
        )}
      </div>
    );
  };

  return (
    <div id="play-area" className="grid scroll-mt-20 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      <div className="mx-auto w-full max-w-[min(640px,calc(100svh-14rem))] space-y-2">
        {playerBar(orientation === (userColor === "w" ? "white" : "black") ? "engine" : "user")}
        <ChessBoard
          id="play"
          fen={browser.fen}
          orientation={orientation}
          interactive={!finished && !g.engineTurn && browser.live}
          movableColor={userColor}
          lastMove={browser.lastMove}
          premove={browser.live ? premove : null}
          onPremove={waiting && browser.live ? setPremove : undefined}
          arrows={arrows}
          onMove={onMove}
        />
        {playerBar(orientation === (userColor === "w" ? "white" : "black") ? "user" : "engine")}
        <MoveNav ply={browser.ply} total={browser.total} goTo={browser.goTo} premove={premove} canPremove={waiting} onCancelPremove={() => setPremove(null)} />
        {!finished && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setPremove(null);
                g.takeBack();
                setTakebacks((t) => t + 1);
                setHint(null);
              }}
              disabled={!g.canTakeBack}
              data-testid="takeback"
            >
              <Icon name="undo" className="h-4 w-4" /> Undo
            </Button>
            <Button variant="secondary" size="sm" onClick={askHint} disabled={g.engineTurn || hintLoading || engineStatus !== "ready"} data-testid="play-hint">
              <Icon name="spark" className="h-4 w-4 text-gold" /> {hintLoading ? "Thinking…" : "Hint"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              Flip
            </Button>
            <Button variant="danger" size="sm" className="ml-auto" onClick={() => setResigned(true)} data-testid="resign">
              <Icon name="flag" className="h-4 w-4" /> Resign
            </Button>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        {finished && outcome && (
          <div
            className={`rounded-2xl p-5 text-center ring-1 animate-pop ${
              outcome.result === "win" ? "bg-success/10 ring-success/30" : outcome.result === "draw" ? "bg-gold/10 ring-gold/30" : "bg-danger/10 ring-danger/30"
            }`}
            data-testid="game-result"
          >
            <p className="font-display text-3xl font-semibold text-fog-50">
              {outcome.result === "win" ? "You won! 🎉" : outcome.result === "draw" ? "Draw" : "You lost"}
            </p>
            <p className="mt-1 text-sm text-fog-300">{outcome.text}</p>
            {outcome.unlocked.map((a) => (
              <p key={a.id} className="mt-3 rounded-xl bg-azure-500/15 px-3 py-2 text-sm text-azure-100 ring-1 ring-azure-400/30">
                🏆 Achievement unlocked: {a.title}
              </p>
            ))}
            <AnalyseGameButton pgn={outcome.pgn} color={userColor} label="Analyse this game" className="mt-4 w-full" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={onRematch} data-testid="rematch">Rematch</Button>
              <Button variant="secondary" onClick={onNewGame}>New game</Button>
            </div>
            {account.status === "signed-in" && account.profile && (
              <p className="mt-3 text-xs text-fog-300">
                Saved to <Link href={`/u/${account.profile.username}`} className="text-azure-300">your game history</Link>.
              </p>
            )}
            {account.status === "signed-out" && (
              <p className="mt-3 text-xs text-fog-300">
                <Link href="/login?next=/play" className="text-azure-300">Sign in</Link> to keep a history of your games.
              </p>
            )}
            <button type="button" className="mt-3 text-sm text-fog-400 hover:text-fog-100" onClick={copyPgn}>
              {copied ? "PGN copied!" : "Copy PGN"}
            </button>
          </div>
        )}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Moves</p>
            {takebacks > 0 && <p className="text-xs text-fog-500">{takebacks} takeback{takebacks === 1 ? "" : "s"}</p>}
          </div>
          <MoveList
            sans={g.sans}
            activeIndex={browser.ply - 1}
            onSelect={(i) => browser.goTo(i + 1)}
            startsWithBlack={startParts[1] === "b"}
            firstMoveNumber={Number(startParts[5] ?? 1)}
            className="mt-2 max-h-72"
            emptyText={userColor === "w" ? "Your move — you have White." : "The computer opens with White."}
          />
        </div>
        {!finished && (
          <button type="button" onClick={onNewGame} className="text-sm text-fog-400 hover:text-fog-100">
            ← Change opponent or colour
          </button>
        )}
      </aside>
    </div>
  );
}
