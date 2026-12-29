"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import type { FamousGame } from "@/data/games";
import { ChessBoard, type HighlightKind } from "@/components/board/ChessBoard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { toUci, tryMove, type MoveInput } from "@/lib/chess/moves";

const AUTOPLAY_MS = 1300;
const REPLY_MS = 500;

interface Line {
  fens: string[];
  moves: Move[];
  glyphs: string[];
}

function buildLine(game: FamousGame): Line {
  const chess = new Chess(game.startFen);
  const fens = [chess.fen()];
  const moves: Move[] = [];
  const glyphs: string[] = [];
  for (const m of game.moves) {
    moves.push(chess.move(m.san));
    fens.push(chess.fen());
    glyphs.push(/[?!]+$/.exec(m.san)?.[0] ?? "");
  }
  return { fens, moves, glyphs };
}

export function GameViewer({ game }: { game: FamousGame }) {
  const line = useMemo(() => buildLine(game), [game]);
  const total = line.moves.length;
  const winner: "w" | "b" = game.result === "0-1" ? "b" : "w";
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [orientation, setOrientation] = useState<"white" | "black">(winner === "w" ? "white" : "black");
  const [mode, setMode] = useState<"watch" | "guess">("watch");
  const [guess, setGuess] = useState({ right: 0, tries: 0, wrong: null as { from: string; to: string } | null, revealed: false });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Autoplay
  useEffect(() => {
    if (!playing) return;
    if (index >= total) {
      queueMicrotask(() => setPlaying(false));
      return;
    }
    const id = setTimeout(() => setIndex((i) => Math.min(total, i + 1)), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [playing, index, total]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode !== "watch" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(total, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, total]);

  const goTo = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(total, i)));
  };

  const firstGuess = line.moves[0]?.color === winner ? 0 : 1;

  // Guess the move: the user plays the winner's moves; the other side is played automatically.
  const startGuess = () => {
    setPlaying(false);
    setMode("guess");
    setGuess({ right: 0, tries: 0, wrong: null, revealed: false });
    // Start on the winner's first move.
    setIndex(firstGuess);
  };

  const advanceAfterGuess = (from: number) => {
    setIndex(from + 1);
    if (from + 1 < total) {
      timers.current.push(setTimeout(() => setIndex(from + 2), REPLY_MS));
    }
  };

  const onMove = (input: MoveInput): boolean => {
    if (mode !== "guess" || index >= total) return false;
    const expected = line.moves[index];
    const played = tryMove(new Chess(line.fens[index]), input);
    if (!played) return false;
    if (toUci(played) === toUci(expected)) {
      setGuess((g) => ({ ...g, right: g.right + (g.revealed ? 0 : 1), tries: g.tries + 1, wrong: null, revealed: false }));
      advanceAfterGuess(index);
      return true;
    }
    setGuess((g) => ({ ...g, wrong: { from: played.from, to: played.to } }));
    timers.current.push(setTimeout(() => setGuess((g) => ({ ...g, wrong: null })), 700));
    return false;
  };

  const reveal = () => {
    setGuess((g) => ({ ...g, tries: g.tries + 1, revealed: false, wrong: null }));
    advanceAfterGuess(index);
  };

  const last = index > 0 ? line.moves[index - 1] : null;
  const comment = index > 0 ? game.moves[index - 1].comment : null;
  const finished = index >= total;
  const highlights: Partial<Record<string, HighlightKind>> = {};
  if (guess.wrong) {
    highlights[guess.wrong.from] = "wrong";
    highlights[guess.wrong.to] = "wrong";
  }
  const hintSquare = mode === "guess" && guess.revealed && !finished ? line.moves[index].from : null;
  if (hintSquare) highlights[hintSquare] = "hint";
  const userTurn = mode === "guess" && !finished && line.moves[index].color === winner;

  const playerName = (c: "w" | "b") => (
    <span className="truncate text-fog-200">
      <span className={`mr-1.5 inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/40 ${c === "w" ? "bg-white" : "bg-ink-950"}`} />
      {c === "w" ? game.white : game.black}
    </span>
  );

  const moveNo = (i: number) => Number(line.fens[i].split(" ")[5]);
  const moveLabel = (i: number) => `${moveNo(i)}${line.moves[i].color === "w" ? "." : "..."} ${line.moves[i].san}${line.glyphs[i]}`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
      <div className="mx-auto w-full min-w-0 max-w-[min(640px,calc(100svh-12rem))]">
        <div className="mb-2 flex items-center justify-between rounded-xl bg-ink-800/70 px-3 py-2 text-sm ring-1 ring-white/10">
          {playerName(orientation === "white" ? "b" : "w")}
          <span className="shrink-0 font-mono text-xs text-fog-400" data-testid="game-progress">
            {index}/{total}
          </span>
        </div>
        <ChessBoard
          id="famous"
          fen={line.fens[index]}
          orientation={orientation}
          interactive={userTurn}
          movableColor={winner}
          lastMove={last ? { from: last.from, to: last.to } : null}
          highlights={highlights}
          onMove={onMove}
        />
        <div className="mt-2 flex items-center rounded-xl bg-ink-800/70 px-3 py-2 text-sm ring-1 ring-white/10">
          {playerName(orientation === "white" ? "w" : "b")}
        </div>

        {/* Controls directly under the board */}
        {mode === "watch" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => goTo(0)} disabled={index === 0} aria-label="Start">⏮</Button>
            <Button variant="secondary" size="sm" onClick={() => goTo(index - 1)} disabled={index === 0} data-testid="game-prev">◀<span className="hidden sm:inline"> Prev</span></Button>
            <Button size="sm" onClick={() => goTo(index + 1)} disabled={finished} data-testid="game-next">Next ▶</Button>
            <Button variant="secondary" size="sm" onClick={() => goTo(total)} disabled={finished} aria-label="End">⏭</Button>
            <Button variant="secondary" size="sm" onClick={() => (finished ? (setIndex(0), setPlaying(true)) : setPlaying((p) => !p))} data-testid="game-play" aria-label={playing ? "Pause" : "Play"}>
              <Icon name="play" className="h-4 w-4" /> <span className="hidden sm:inline">{playing ? "Pause" : "Play"}</span>
            </Button>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              Flip
            </Button>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-gold/10 px-3 py-1.5 text-sm text-gold ring-1 ring-gold/25" data-testid="guess-score">
              Found {guess.right}/{Math.ceil((total - firstGuess) / 2)}
            </span>
            <Button variant="secondary" size="sm" onClick={() => setGuess((g) => ({ ...g, revealed: true }))} disabled={!userTurn || guess.revealed}>
              <Icon name="spark" className="h-4 w-4 text-gold" /> Hint
            </Button>
            <Button variant="secondary" size="sm" onClick={reveal} disabled={!userTurn}>Show move</Button>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setMode("watch")}>Stop</Button>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-2xl p-5" data-testid="game-comment">
          {mode === "guess" && !finished ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Guess the move</p>
              <p className="mt-2 text-sm text-fog-200">
                {userTurn
                  ? `You are ${winner === "w" ? game.white : game.black}. What did they play here?`
                  : "Opponent's reply…"}
              </p>
              {comment && <p className="mt-3 text-sm text-fog-400">{comment}</p>}
            </>
          ) : finished ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure-400">Final position · {game.result}</p>
              <p className="mt-2 text-sm leading-relaxed text-fog-200">{comment ? `${comment} ` : ""}{game.ending}</p>
              {mode === "guess" && <p className="mt-3 font-semibold text-gold">You found {guess.right} of the game&apos;s moves.</p>}
            </>
          ) : index === 0 ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure-400">Ready</p>
              <p className="mt-2 text-sm text-fog-200">Press Next or Play to replay the game, or test yourself with Guess the move.</p>
            </>
          ) : (
            <>
              <p className="font-mono text-sm font-semibold text-azure-300">{moveLabel(index - 1)}</p>
              <p className="mt-2 min-h-[2.5rem] text-sm leading-relaxed text-fog-200">{comment ?? "—"}</p>
            </>
          )}
        </div>

        {mode === "watch" && (
          <Button variant="secondary" className="w-full" onClick={startGuess} data-testid="guess-start">
            <Icon name="target" className="h-4 w-4 text-gold" /> Guess the move as {winner === "w" ? "White" : "Black"}
          </Button>
        )}

        {game.highlights.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Key moments</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {game.highlights.map((h) => (
              <button
                key={h.ply}
                type="button"
                onClick={() => {
                  setMode("watch");
                  goTo(h.ply + 1);
                }}
                className="rounded-lg bg-ink-700/70 px-2.5 py-1.5 text-xs text-fog-100 ring-1 ring-white/10 hover:ring-azure-400/40"
              >
                {h.label} <span className="font-mono text-fog-400">{moveLabel(h.ply)}</span>
              </button>
            ))}
          </div>
        </div>
        )}

        <div className="glass rounded-2xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Moves</p>
          <div className="scroll-thin mt-2 flex max-h-60 flex-wrap gap-1 overflow-y-auto font-mono text-[13px]">
            {line.moves.map((m, i) => {
              const hidden = mode === "guess" && i >= index;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={mode === "guess"}
                  onClick={() => goTo(i + 1)}
                  className={`rounded-md px-1.5 py-0.5 transition ${
                    i === index - 1 ? "bg-azure-500/30 text-azure-100" : game.moves[i].comment ? "text-gold hover:bg-white/5" : "text-fog-200 hover:bg-white/5"
                  }`}
                >
                  {(m.color === "w" || i === 0) && <span className="mr-1 text-fog-500">{moveNo(i)}{m.color === "w" ? "." : "…"}</span>}
                  {hidden ? "···" : `${m.san}${line.glyphs[i]}`}
                </button>
              );
            })}
          </div>
          {game.moves.some((m) => m.comment) && <p className="mt-2 text-[11px] text-fog-500">Gold moves have a note.</p>}
        </div>
      </aside>
    </div>
  );
}
