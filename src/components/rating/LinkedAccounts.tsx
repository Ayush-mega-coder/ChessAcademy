"use client";

import { useState } from "react";
import { useProgress, progressActions } from "@/lib/progress/useProgress";
import { getSnapshot } from "@/lib/progress/store";
import { displayElo, fetchLinkedRating, SITE_LABEL, type EloSite } from "@/lib/rating/elo";
import { Button } from "@/components/ui/Button";

const SITES: EloSite[] = ["chesscom", "lichess"];

/** Link a Chess.com or Lichess username so its rating is shown as the player's Elo. */
export function LinkedAccounts() {
  const { progress, hydrated } = useProgress();
  const elo = displayElo(progress);

  return (
    <section className="glass space-y-4 rounded-2xl p-6" data-testid="linked-accounts">
      <div>
        <h2 className="font-semibold text-fog-50">Chess Elo</h2>
        <p className="mt-1 text-sm text-fog-400">
          Link your Chess.com or Lichess account to show your real rating. Without one, your Elo comes from games you play here.
        </p>
        {hydrated && (
          <p className="mt-3 text-sm text-fog-300">
            Showing <span className="font-display text-xl font-semibold tabular-nums text-fog-50" data-testid="elo-value">{elo.value}</span>{" "}
            <span className="text-fog-400">· {elo.source}</span>
          </p>
        )}
      </div>
      {SITES.map((site) => (
        <SiteRow key={site} site={site} linkedName={hydrated ? progress.linked[site] : null} />
      ))}
    </section>
  );
}

function SiteRow({ site, linkedName }: { site: EloSite; linkedName: string | null }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const link = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetchLinkedRating(site, name);
    setBusy(false);
    if ("error" in r) return setError(r.error);
    progressActions.setLinked({ ...getSnapshot().progress.linked, [site]: name.trim(), rating: r });
    setName("");
  };

  const unlink = () => {
    const linked = getSnapshot().progress.linked;
    progressActions.setLinked({ ...linked, [site]: null, rating: linked.rating?.site === site ? null : linked.rating });
  };

  if (linkedName) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-ink-800/60 px-4 py-3 ring-1 ring-white/5">
        <p className="min-w-0 truncate text-sm text-fog-200">
          <span className="text-fog-400">{SITE_LABEL[site]}:</span> {linkedName}
        </p>
        <Button size="sm" variant="ghost" onClick={unlink}>Unlink</Button>
      </div>
    );
  }
  return (
    <form onSubmit={link} className="space-y-1">
      <div className="flex gap-2">
        <input
          className="h-10 min-w-0 flex-1 rounded-xl bg-ink-900/80 px-3 text-sm text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400"
          placeholder={`${SITE_LABEL[site]} username`}
          aria-label={`${SITE_LABEL[site]} username`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoCapitalize="none"
          spellCheck={false}
        />
        <Button type="submit" size="sm" disabled={busy || !name.trim()}>{busy ? "Checking…" : "Link"}</Button>
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </form>
  );
}
