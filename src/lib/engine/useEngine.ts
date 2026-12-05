"use client";

import { useEffect, useRef, useState } from "react";
import { StockfishEngine } from "./stockfish";

export type EngineStatus = "loading" | "ready" | "error";

/** One Stockfish worker per component; terminated on unmount. */
export function useEngine() {
  const engineRef = useRef<StockfishEngine | null>(null);
  const [status, setStatus] = useState<EngineStatus>("loading");

  useEffect(() => {
    let cancelled = false;
    let engine: StockfishEngine | null = null;
    try {
      engine = new StockfishEngine(undefined, () => {
        if (!cancelled) setStatus("error");
      });
      engineRef.current = engine;
      engine.ready().then(() => {
        if (!cancelled) setStatus("ready");
      });
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setStatus("error");
      });
    }
    return () => {
      cancelled = true;
      engine?.terminate();
      engineRef.current = null;
    };
  }, []);

  return { engineRef, status };
}
