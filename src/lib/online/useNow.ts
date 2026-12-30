"use client";

import { useEffect, useState } from "react";

/** The time, updated every second while `on` (0 until the first update, as pages are prerendered). */
export function useNow(on: boolean): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now());
    queueMicrotask(tick);
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

export function elapsed(from: number, now: number): string {
  const s = Math.max(0, Math.floor((now - from) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
