"use client";

import { useEffect, useState, type RefObject } from "react";
import type { StockfishEngine } from "@/lib/engine/stockfish";
import type { PositionAnalysis } from "@/lib/analysis/classify";
import { analysePosition } from "@/lib/analysis/review";

/**
 * Streams multi-line engine analysis of `fen` while `enabled`.
 * Results are tagged with their FEN so stale lines are never shown for a new position.
 */
export function useLiveAnalysis(
  engineRef: RefObject<StockfishEngine | null>,
  ready: boolean,
  fen: string,
  { enabled, lines, depth }: { enabled: boolean; lines: number; depth: number },
) {
  const [state, setState] = useState<{ fen: string; analysis: PositionAnalysis } | null>(null);

  useEffect(() => {
    const engine = engineRef.current;
    if (!enabled || !ready || !engine) return;
    const ctrl = new AbortController();
    // Small delay so scrolling through moves doesn't queue a search per position.
    const t = setTimeout(() => {
      analysePosition(engine, fen, {
        depth,
        multipv: lines,
        signal: ctrl.signal,
        onInfo: (analysis) => {
          if (!ctrl.signal.aborted) setState({ fen, analysis });
        },
      }).then((analysis) => {
        if (!ctrl.signal.aborted && (analysis.lines.length || analysis.depth === 99)) setState({ fen, analysis });
      });
    }, 120);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [engineRef, ready, fen, enabled, lines, depth]);

  return state && state.fen === fen && enabled ? state.analysis : null;
}
