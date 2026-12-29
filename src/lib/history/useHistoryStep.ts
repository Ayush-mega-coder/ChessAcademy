"use client";

import { useSearchParams } from "next/navigation";

function urlWith(name: string, on: boolean) {
  const url = new URL(window.location.href);
  if (on) url.searchParams.set(name, "1");
  else url.searchParams.delete(name);
  return `${url.pathname}${url.search}`;
}

/**
 * Gives a screen inside a page (a running game, a puzzle run) its own step in the browser history,
 * so Back returns to the choices before it and Forward returns to it. Uses `?name=1` in the address.
 * Use this whenever a component swaps its whole view. The component needs a Suspense boundary around it.
 */
export function useHistoryStep(name: string) {
  const active = useSearchParams().has(name);
  return {
    active,
    enter: () => {
      // After a refresh the address can already have the step; don't add a second one for Back then.
      if (!active) window.history.pushState(null, "", urlWith(name, true));
    },
    leave: () => window.history.replaceState(null, "", urlWith(name, false)),
  };
}
