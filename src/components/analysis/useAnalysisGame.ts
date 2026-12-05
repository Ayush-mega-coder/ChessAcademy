"use client";

import { useCallback, useMemo, useState } from "react";
import { Chess, type Move } from "chess.js";
import { START_FEN, tryMove, type MoveInput } from "@/lib/chess/moves";

export interface Variation {
  /** Main-line ply the variation branches from (its first move replaces main move `from`). */
  from: number;
  sans: string[];
}

interface State {
  startFen: string;
  main: string[];
  headers: Record<string, string>;
  /** When true the main line is a loaded game: new moves become variations. */
  locked: boolean;
  variation: Variation | null;
  /** Cursor: main-line ply, or ply inside the variation (1…length). */
  cursor: { line: "main" | "var"; ply: number };
  /** Bumped whenever a new game/position is loaded. */
  gameId: number;
}

function replay(startFen: string, sans: string[]): { fens: string[]; moves: Move[] } {
  const g = new Chess(startFen);
  const fens = [g.fen()];
  const moves: Move[] = [];
  for (const san of sans) {
    moves.push(g.move(san));
    fens.push(g.fen());
  }
  return { fens, moves };
}

export function useAnalysisGame() {
  const [s, setS] = useState<State>({
    startFen: START_FEN,
    main: [],
    headers: {},
    locked: false,
    variation: null,
    cursor: { line: "main", ply: 0 },
    gameId: 0,
  });

  const main = useMemo(() => replay(s.startFen, s.main), [s.startFen, s.main]);
  const variation = useMemo(() => {
    if (!s.variation) return null;
    return replay(main.fens[s.variation.from], s.variation.sans);
  }, [main, s.variation]);

  const inVariation = s.cursor.line === "var" && !!s.variation;
  const fen = inVariation ? variation!.fens[s.cursor.ply] : main.fens[s.cursor.ply];
  const lastMove: Move | null = inVariation ? variation!.moves[s.cursor.ply - 1] : (main.moves[s.cursor.ply - 1] ?? null);
  const game = useMemo(() => new Chess(fen), [fen]);

  const makeMove = useCallback(
    (input: MoveInput | string): Move | null => {
      const g = new Chess(fen);
      let move: Move | null;
      if (typeof input === "string") {
        try {
          move = g.move(input);
        } catch {
          move = null;
        }
      } else move = tryMove(g, input);
      if (!move) return null;
      const san = move.san;
      setS((st) => {
        if (st.cursor.line === "var" && st.variation) {
          const n = st.cursor.ply;
          if (st.variation.sans[n] === san) return { ...st, cursor: { line: "var", ply: n + 1 } };
          return { ...st, variation: { ...st.variation, sans: [...st.variation.sans.slice(0, n), san] }, cursor: { line: "var", ply: n + 1 } };
        }
        const p = st.cursor.ply;
        if (st.main[p] === san) return { ...st, cursor: { line: "main", ply: p + 1 } };
        if (!st.locked && p === st.main.length) return { ...st, main: [...st.main, san], cursor: { line: "main", ply: p + 1 } };
        return { ...st, variation: { from: p, sans: [san] }, cursor: { line: "var", ply: 1 } };
      });
      return move;
    },
    [fen],
  );

  /** Plays a sequence of moves as a variation from the given main-line ply. */
  const playLine = useCallback((fromFen: string, sans: string[]) => {
    setS((st) => {
      const mainFens = replay(st.startFen, st.main).fens;
      const from = mainFens.indexOf(fromFen);
      if (from >= 0) return { ...st, variation: { from, sans }, cursor: { line: "var", ply: Math.min(1, sans.length) } };
      // Branch from inside the current variation
      if (st.variation) {
        const vf = replay(mainFens[st.variation.from], st.variation.sans).fens;
        const at = vf.indexOf(fromFen);
        if (at >= 0) {
          return { ...st, variation: { ...st.variation, sans: [...st.variation.sans.slice(0, at), ...sans] }, cursor: { line: "var", ply: at + 1 } };
        }
      }
      return st;
    });
  }, []);

  const goTo = useCallback((ply: number) => {
    setS((st) => ({ ...st, cursor: { line: "main", ply: Math.max(0, Math.min(st.main.length, ply)) } }));
  }, []);

  const goToVar = useCallback((ply: number) => {
    setS((st) => (st.variation ? { ...st, cursor: { line: "var", ply: Math.max(1, Math.min(st.variation.sans.length, ply)) } } : st));
  }, []);

  const step = useCallback((delta: number) => {
    setS((st) => {
      if (st.cursor.line === "var" && st.variation) {
        const next = st.cursor.ply + delta;
        if (next <= 0) return { ...st, cursor: { line: "main", ply: st.variation.from } };
        return { ...st, cursor: { line: "var", ply: Math.min(st.variation.sans.length, next) } };
      }
      return { ...st, cursor: { line: "main", ply: Math.max(0, Math.min(st.main.length, st.cursor.ply + delta)) } };
    });
  }, []);

  const toEnd = useCallback(() => {
    setS((st) =>
      st.cursor.line === "var" && st.variation
        ? { ...st, cursor: { line: "var", ply: st.variation.sans.length } }
        : { ...st, cursor: { line: "main", ply: st.main.length } },
    );
  }, []);

  const toStart = useCallback(() => setS((st) => ({ ...st, variation: null, cursor: { line: "main", ply: 0 } })), []);

  const exitVariation = useCallback(() => {
    setS((st) => (st.variation ? { ...st, variation: null, cursor: { line: "main", ply: st.variation.from } } : st));
  }, []);

  /** Takes back the last move of the line being shown (or steps back in a locked game). */
  const undo = useCallback(() => {
    setS((st) => {
      if (st.cursor.line === "var" && st.variation) {
        const sans = st.variation.sans.slice(0, -1);
        if (!sans.length) return { ...st, variation: null, cursor: { line: "main", ply: st.variation.from } };
        return { ...st, variation: { ...st.variation, sans }, cursor: { line: "var", ply: Math.min(st.cursor.ply, sans.length) } };
      }
      if (!st.locked && st.main.length) {
        const main = st.main.slice(0, -1);
        return { ...st, main, variation: null, cursor: { line: "main", ply: Math.min(st.cursor.ply, main.length) } };
      }
      return { ...st, cursor: { line: "main", ply: Math.max(0, st.cursor.ply - 1) } };
    });
  }, []);

  const load = useCallback((startFen: string, sans: string[], headers: Record<string, string> = {}, locked = sans.length > 0) => {
    setS((st) => ({
      startFen,
      main: sans,
      headers,
      locked,
      variation: null,
      cursor: { line: "main", ply: sans.length },
      gameId: st.gameId + 1,
    }));
  }, []);

  /** Turns a loaded game back into a free board, keeping its moves. */
  const unlock = useCallback(() => setS((st) => ({ ...st, locked: false, gameId: st.gameId + 1 })), []);

  /** Freezes the main line (used once a report is run on it). */
  const lock = useCallback(() => setS((st) => (st.locked ? st : { ...st, locked: true })), []);

  return {
    game,
    fen,
    startFen: s.startFen,
    headers: s.headers,
    locked: s.locked,
    gameId: s.gameId,
    main: s.main,
    mainFens: main.fens,
    mainMoves: main.moves,
    variation: s.variation,
    variationMoves: variation?.moves ?? [],
    variationFens: variation?.fens ?? [],
    cursor: s.cursor,
    inVariation,
    lastMove,
    makeMove,
    playLine,
    goTo,
    goToVar,
    step,
    toStart,
    toEnd,
    exitVariation,
    undo,
    load,
    unlock,
    lock,
  };
}

export type AnalysisGame = ReturnType<typeof useAnalysisGame>;
