"use client";

import { useEffect } from "react";
import { useProgress, progressActions } from "@/lib/progress/useProgress";
import { getSnapshot } from "@/lib/progress/store";
import { displayElo, fetchLinkedRating, type EloSite } from "./elo";

const STALE_MS = 6 * 60 * 60 * 1000;
let refreshing = false;

/** Which linked site's rating is shown: the one linked last, else Chess.com, else Lichess. */
export function activeSite(linked: { chesscom: string | null; lichess: string | null; rating: { site: EloSite } | null }): EloSite | null {
  if (linked.rating && linked[linked.rating.site]) return linked.rating.site;
  if (linked.chesscom) return "chesscom";
  if (linked.lichess) return "lichess";
  return null;
}

/** Fetches a linked account's rating and saves it. */
export async function refreshLinkedRating(site: EloSite): Promise<string | null> {
  const name = getSnapshot().progress.linked[site];
  if (!name) return null;
  const r = await fetchLinkedRating(site, name);
  if ("error" in r) return r.error;
  const linked = getSnapshot().progress.linked;
  if (linked[site] !== name) return null; // unlinked meanwhile
  progressActions.setLinked({ ...linked, rating: r });
  return null;
}

/** The player's Elo for display; keeps a linked Chess.com / Lichess rating fresh (every few hours). */
export function useElo() {
  const { progress, hydrated } = useProgress();
  const site = hydrated ? activeSite(progress.linked) : null;
  const fetchedAt = progress.linked.rating?.site === site ? progress.linked.rating?.fetchedAt : undefined;

  useEffect(() => {
    if (!site || refreshing) return;
    const age = fetchedAt ? Date.now() - Date.parse(fetchedAt) : Infinity;
    if (age < STALE_MS) return;
    refreshing = true;
    void refreshLinkedRating(site).finally(() => {
      refreshing = false;
    });
  }, [site, fetchedAt]);

  return { elo: hydrated ? displayElo(progress) : null, hydrated };
}
