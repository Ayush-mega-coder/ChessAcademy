"use client";

import { useCallback, useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { START_FEN, getStatus, tryMove, type MoveInput } from "@/lib/chess/moves";

interface GameState {
  startFen: string;
  sans: string[];
}

function build(state: GameState): Chess {
  const game = new Chess(state.startFen);
  for (const san of state.sans) game.move(san);
  return game;
}

export interface LoadResult {
  ok: boolean;
  error?: string;
}

/**
 * Owns a chess game as immutable state (start FEN + SAN history) and exposes
 * the derived chess.js instance. Every move is validated by chess.js.
 */
export function useChessGame(initialFen: string = START_FEN) {
  const [state, setState] = useState<GameState>({ startFen: initialFen, sans: [] });
  const game = useMemo(() => build(state), [state]);
  const history: Move[] = useMemo(() => game.history({ verbose: true }), [game]);
  const last = history.at(-1);

  const makeMove = useCallback(
    (input: MoveInput | string): Move | null => {
      const next = build(state);
      let move: Move | null;
      if (typeof input === "string") {
        try {
          move = next.move(input);
        } catch {
          move = null;
        }
      } else {
        move = tryMove(next, input);
      }
      if (move) setState({ startFen: state.startFen, sans: [...state.sans, move.san] });
      return move;
    },
    [state],
  );

  const undo = useCallback(() => {
    setState((s) => (s.sans.length ? { ...s, sans: s.sans.slice(0, -1) } : s));
  }, []);

  const reset = useCallback(() => setState((s) => ({ ...s, sans: [] })), []);

  const loadFen = useCallback((fen: string): LoadResult => {
    try {
      const g = new Chess(fen.trim());
      setState({ startFen: g.fen(), sans: [] });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, []);

  const loadPgn = useCallback((pgn: string): LoadResult => {
    try {
      const g = new Chess();
      g.loadPgn(pgn.trim());
      const headers = g.getHeaders();
      const startFen = headers.SetUp === "1" && headers.FEN ? headers.FEN : START_FEN;
      setState({ startFen, sans: g.history() });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, []);

  return {
    game,
    fen: game.fen(),
    startFen: state.startFen,
    history,
    lastMove: last ? { from: last.from, to: last.to } : null,
    status: getStatus(game),
    pgn: game.pgn(),
    makeMove,
    undo,
    reset,
    loadFen,
    loadPgn,
  };
}
