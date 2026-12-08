"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { playSound } from "@/lib/sound/sounds";
import { soundForTransition } from "@/lib/sound/moveSound";

/**
 * Lets a player look back through the moves of a game that is still going on.
 * When a new move is played the board returns to the current position.
 */
export function useMoveBrowser(startFen: string, sans: string[]) {
  const total = sans.length;
  const { fens, moves } = useMemo(() => {
    const g = new Chess(startFen);
    const fens = [g.fen()];
    const moves = sans.map((san) => {
      const m = g.move(san);
      fens.push(g.fen());
      return { from: m.from as string, to: m.to as string };
    });
    return { fens, moves };
  }, [startFen, sans]);

  // Tied to the game length it was chosen at, so it lapses by itself when a move is played.
  const [view, setView] = useState<{ ply: number; total: number } | null>(null);
  const live = !view || view.total !== total || view.ply >= total;
  const ply = live ? total : view.ply;
  const goTo = (to: number) => setView(to >= total ? null : { ply: Math.max(0, to), total });

  // The board is silent when it jumps several moves, so announce a move that arrives while looking back.
  const previous = useRef(total);
  const announce = useEffectEvent((before: number) => {
    if (total !== before + 1 || view?.total !== before || view.ply >= before) return;
    const sound = soundForTransition(fens[before], fens[total]);
    if (sound) playSound(sound);
  });
  useEffect(() => {
    const before = previous.current;
    previous.current = total;
    if (before !== total) announce(before);
  }, [total]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const el = e.target as HTMLElement | null;
    if (e.metaKey || e.ctrlKey || e.altKey || (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable))) return;
    if (e.key === "ArrowLeft") goTo(ply - 1);
    else if (e.key === "ArrowRight") goTo(ply + 1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(total);
    else return;
    e.preventDefault();
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return { ply, total, live, fen: fens[ply], lastMove: ply > 0 ? moves[ply - 1] : null, goTo };
}
