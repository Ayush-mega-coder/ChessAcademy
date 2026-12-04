"use client";

import { useSyncExternalStore } from "react";
import { todayKey } from "./dates";

const noopSubscribe = () => () => {};

/** Today's local date key on the client; null during SSR/prerender (no clock access on the server). */
export function useToday(): string | null {
  return useSyncExternalStore(noopSubscribe, () => todayKey(), () => null);
}
