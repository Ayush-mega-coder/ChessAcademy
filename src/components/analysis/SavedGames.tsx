"use client";

import { useEffect, useState } from "react";
import { deleteSavedGame, listSavedGames, type SavedGame } from "@/lib/account/savedGames";

/** The signed-in player's saved games. `version` changes when a game was just saved. */
export function SavedGames({ version, onOpen }: { version: number; onOpen: (game: SavedGame) => void }) {
  const [games, setGames] = useState<SavedGame[]>([]);

  useEffect(() => {
    let cancelled = false;
    void listSavedGames().then((list) => {
      if (!cancelled && list) setGames(list);
    });
    return () => {
      cancelled = true;
    };
  }, [version]);

  if (!games.length) return null;
  return (
    <div className="glass rounded-2xl p-5" data-testid="saved-games">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fog-400">Saved games</p>
      <ul className="scroll-thin mt-3 max-h-64 space-y-1 overflow-y-auto">
        {games.map((g) => {
          const title = `${g.headers.White || "White"} – ${g.headers.Black || "Black"}`;
          return (
            <li key={g.id} className="flex items-center gap-1">
              <button type="button" onClick={() => onOpen(g)} className="min-w-0 flex-1 rounded-lg px-2 py-1.5 text-left hover:bg-white/5">
                <span className="block truncate text-sm text-fog-100">{title}</span>
                <span className="block text-[11px] text-fog-500">
                  {g.headers.Result && g.headers.Result !== "*" ? `${g.headers.Result} · ` : ""}saved {new Date(g.created_at).toLocaleDateString()}
                </span>
              </button>
              <button
                type="button"
                aria-label={`Delete ${title}`}
                onClick={async () => {
                  if (!window.confirm(`Delete ${title} from your saved games?`)) return;
                  if (await deleteSavedGame(g.id)) setGames((list) => list.filter((x) => x.id !== g.id));
                }}
                className="shrink-0 rounded-lg px-2 py-1.5 text-xs text-fog-500 hover:bg-white/5 hover:text-danger"
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
