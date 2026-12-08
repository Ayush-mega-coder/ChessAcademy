"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import type { MoveInput } from "@/lib/chess/moves";

/**
 * Holds one premove and plays it as soon as the opponent has moved. If it isn't legal by then it is
 * dropped. `ply` is the number of moves played so far, `waiting` whether it is the opponent's turn.
 */
export function usePremove({ ply, waiting, myTurn, play }: { ply: number; waiting: boolean; myTurn: boolean; play: (move: MoveInput) => boolean }) {
  const [stored, setStored] = useState<{ ply: number; move: MoveInput } | null>(null);

  const fire = useEffectEvent((s: { ply: number; move: MoveInput }) => {
    setStored(null);
    // Only right after the opponent's reply, not after a takeback or a move the server refused.
    if (s.ply + 1 === ply) play(s.move);
  });

  useEffect(() => {
    if (!myTurn || !stored) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) fire(stored);
    });
    return () => {
      cancelled = true;
    };
  }, [myTurn, stored]);

  const setPremove = useCallback((move: MoveInput | null) => setStored(move ? { ply, move } : null), [ply]);
  return { premove: waiting && stored?.ply === ply ? stored.move : null, setPremove };
}
