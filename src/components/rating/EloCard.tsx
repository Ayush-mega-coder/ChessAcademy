"use client";

import { useState } from "react";
import { useProgress, progressActions } from "@/lib/progress/useProgress";
import { displayElo, fetchLinkedRating, SITE_LABEL, TIME_CLASSES, type EloSite } from "@/lib/rating/elo";
import { activeSite } from "@/lib/rating/useElo";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Chess Elo tile: shows the rapid rating of a linked Chess.com / Lichess account, and connects one right here. */
export function EloCard() {
  const { progress } = useProgress();
  const [editing, setEditing] = useState(false);
  const site = activeSite(progress.linked);
  const name = site ? progress.linked[site] : null;
  const rating = site && progress.linked.rating?.site === site ? progress.linked.rating : null;
  const elo = displayElo(progress);
  const others = rating ? TIME_CLASSES.filter((tc) => tc !== rating.timeClass && rating.ratings[tc]) : [];

  return (
    <div className={`glass rounded-2xl p-5 animate-fade-up ${editing ? "col-span-2" : ""}`} data-testid="stat-chess-elo">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-fog-400">Chess Elo{rating ? ` · ${cap(rating.timeClass)}` : ""}</p>
        <Icon name="crown" className="h-5 w-5 text-azure-300" />
      </div>
      <p className="mt-3 font-display text-2xl font-semibold tabular-nums text-fog-50 sm:text-3xl" data-testid="elo-value">{elo.value}</p>
      {rating && others.length > 0 && (
        <p className="mt-1 text-xs text-fog-300" data-testid="elo-others">
          {others.map((tc) => `${cap(tc)} ${rating.ratings[tc]}`).join(" · ")}
        </p>
      )}
      {editing ? (
        <ConnectForm initialSite={site ?? "chesscom"} linkedName={name} onDone={() => setEditing(false)} />
      ) : (
        <p className="mt-1 text-xs text-fog-400">
          {name && site ? `${SITE_LABEL[site]} · ${name}` : "From games here"}
          {" · "}
          <button type="button" className="font-medium text-azure-300 hover:text-azure-200" onClick={() => setEditing(true)} data-testid="elo-connect">
            {name ? "Change" : "Connect Chess.com"}
          </button>
        </p>
      )}
    </div>
  );
}

function ConnectForm({ initialSite, linkedName, onDone }: { initialSite: EloSite; linkedName: string | null; onDone: () => void }) {
  const [site, setSite] = useState<EloSite>(initialSite);
  const [name, setName] = useState(linkedName ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetchLinkedRating(site, name);
    setBusy(false);
    if ("error" in r) return setError(r.error);
    // One connected account at a time keeps it simple.
    const n = name.trim();
    progressActions.setLinked({ chesscom: site === "chesscom" ? n : null, lichess: site === "lichess" ? n : null, rating: r });
    onDone();
  };

  const disconnect = () => {
    progressActions.setLinked({ chesscom: null, lichess: null, rating: null });
    onDone();
  };

  return (
    <form onSubmit={connect} className="mt-3 space-y-2" data-testid="elo-form">
      <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs">
        {(["chesscom", "lichess"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSite(id)}
            aria-pressed={site === id}
            className={`flex-1 rounded-md px-2 py-1.5 font-semibold ${site === id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
          >
            {SITE_LABEL[id]}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="h-10 min-w-0 flex-1 rounded-xl bg-ink-900/80 px-3 text-sm text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400"
          placeholder={`${SITE_LABEL[site]} username`}
          aria-label={`${SITE_LABEL[site]} username`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
        />
        <Button type="submit" size="sm" className="h-10" disabled={busy || !name.trim()}>
          {busy ? "…" : "Connect"}
        </Button>
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      <div className="flex gap-3 text-xs">
        <button type="button" className="text-fog-400 hover:text-fog-200" onClick={onDone}>Cancel</button>
        {linkedName && <button type="button" className="text-danger/80 hover:text-danger" onClick={disconnect}>Disconnect</button>}
      </div>
    </form>
  );
}
