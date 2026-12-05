"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { getStatus, tryMove, type MoveInput } from "@/lib/chess/moves";
import { uciToMove } from "./stockfish";

interface State {
  startFen: string;
  sans: string[];
}

function build(state: State): Chess {
  const game = new Chess(state.startFen);
  for (const san of state.sans) game.move(san);
  return game;
}

export interface EngineGameOptions {
  startFen: string;
  /** The human's colour. The engine plays the other side. */
  userColor: "w" | "b";
  /** Returns the engine's move (UCI) for a position. */
  chooseMove: (fen: string) => Promise<string | null>;
  /** When false the engine waits (e.g. still loading, or the game is over). */
  enabled: boolean;
  /** Delay before the engine's move appears, so it doesn't feel instant. */
  minThinkMs?: number;
  /** Extra end condition (e.g. an endgame drill is already won or lost). */
  stopWhen?: (sans: string[]) => boolean;
}

/**
 * A game between the user and the engine, stored as start FEN + SAN moves.
 * Whenever it is the engine's turn, it asks `chooseMove` and plays the answer.
 */
export function useEngineGame({ startFen, userColor, chooseMove, enabled, minThinkMs = 350, stopWhen }: EngineGameOptions) {
  const [state, setState] = useState<State>({ startFen, sans: [] });
  const [thinking, setThinking] = useState(false);
  const game = useMemo(() => build(state), [state]);
  const history: Move[] = useMemo(() => game.history({ verbose: true }), [game]);
  const status = getStatus(game);
  const over = (status.kind !== "playing" && status.kind !== "check") || (stopWhen?.(state.sans) ?? false);
  const engineTurn = !over && game.turn() !== userColor;

  useEffect(() => {
    if (!enabled || !engineTurn) return;
    let cancelled = false;
    const fen = game.fen();
    const token = `${state.startFen}|${state.sans.length}`;
    const started = Date.now();
    queueMicrotask(() => !cancelled && setThinking(true));
    chooseMove(fen).then((uci) => {
      const wait = Math.max(0, minThinkMs - (Date.now() - started));
      setTimeout(() => {
        if (cancelled) return;
        setThinking(false);
        if (!uci) return;
        setState((s) => {
          if (`${s.startFen}|${s.sans.length}` !== token) return s;
          const g = build(s);
          try {
            const m = g.move(uciToMove(uci));
            return { ...s, sans: [...s.sans, m.san] };
          } catch {
            return s;
          }
        });
      }, wait);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, engineTurn, game, state, chooseMove, minThinkMs]);

  const userMove = useCallback(
    (input: MoveInput): Move | null => {
      if (game.turn() !== userColor || over) return null;
      const g = build(state);
      const move = tryMove(g, input);
      if (move) setState({ ...state, sans: [...state.sans, move.san] });
      return move;
    },
    [game, over, state, userColor],
  );

  /** Takes back the user's last move (and the engine's reply to it, if it came). */
  const takeBack = useCallback(() => {
    setThinking(false);
    setState((s) => {
      const g = build(s);
      const back = g.turn() === userColor ? 2 : 1;
      return { ...s, sans: s.sans.slice(0, Math.max(0, s.sans.length - back)) };
    });
  }, [userColor]);

  const restart = useCallback((fen?: string) => {
    setThinking(false);
    setState((s) => ({ startFen: fen ?? s.startFen, sans: [] }));
  }, []);

  const last = history.at(-1);
  const userMoves = history.filter((m) => m.color === userColor).length;
  return {
    canTakeBack: userMoves > 0,
    game,
    fen: game.fen(),
    startFen: state.startFen,
    sans: state.sans,
    history,
    lastMove: last ? { from: last.from, to: last.to } : null,
    status,
    over,
    engineTurn,
    thinking: thinking && engineTurn,
    userMove,
    takeBack,
    restart,
  };
}
