"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, accountsEnabled } from "@/lib/account/supabase";
import { isMissingColumn, useAccount } from "@/lib/account/account";
import { Avatar } from "./Avatar";

type Board = "elo" | "puzzle_rating" | "rush_best" | "current_streak";
type Row = { id: string; username: string; display_name: string | null; avatar_url: string | null; value: number };

const BOARDS: { id: Board; label: string; unit: string }[] = [
  { id: "elo", label: "Elo", unit: "" },
  { id: "puzzle_rating", label: "Puzzle rating", unit: "" },
  { id: "rush_best", label: "Puzzle Rush", unit: " solved" },
  { id: "current_streak", label: "Streak", unit: " days" },
];

export function Leaderboard() {
  const account = useAccount();
  const [board, setBoard] = useState<Board>("elo");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await sb.from("profiles").select(`id, username, display_name, avatar_url, ${board}`).order(board, { ascending: false }).limit(50);
      if (cancelled) return;
      setNeedsUpgrade(Boolean(error && isMissingColumn(error)));
      setRows(((data ?? []) as unknown as Record<string, unknown>[]).map((r) => ({ ...(r as unknown as Row), value: Number(r[board] ?? 0) })));
    })();
    return () => {
      cancelled = true;
    };
  }, [board]);

  if (!accountsEnabled) return <p className="text-fog-300">The leaderboard needs accounts, which aren&apos;t switched on yet.</p>;
  const unit = BOARDS.find((b) => b.id === board)!.unit;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Leaderboard">
        {BOARDS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setRows(null);
              setBoard(b.id);
            }}
            aria-pressed={board === b.id}
            className={`rounded-full px-4 py-2 text-sm ring-1 transition ${board === b.id ? "bg-azure-500 text-white ring-azure-400" : "bg-ink-800/70 text-fog-300 ring-white/10"}`}
          >
            {b.label}
          </button>
        ))}
      </div>
      {account.status === "signed-out" && (
        <p className="mt-4 text-sm text-fog-400">
          <Link href="/login?next=/leaderboard" className="text-azure-300">Sign in</Link> to appear on the leaderboard.
        </p>
      )}
      {needsUpgrade && (
        <p className="mt-4 rounded-xl bg-gold/10 p-3 text-sm text-gold ring-1 ring-gold/30">
          The Elo leaderboard needs a database update: run <code>supabase/migrations/0005_elo.sql</code> in Supabase.
        </p>
      )}
      <ol className="glass mt-6 divide-y divide-white/5 overflow-hidden rounded-2xl">
        {rows === null
          ? Array.from({ length: 5 }, (_, i) => <li key={i} className="h-14 animate-pulse bg-ink-800/40" />)
          : rows.length === 0
            ? <li className="p-5 text-sm text-fog-400">No players yet — be the first!</li>
            : rows.map((r, i) => (
                <li key={r.id} className={r.id === account.userId ? "bg-azure-500/10" : ""}>
                  <Link href={`/u/${r.username}`} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03]">
                    <span className={`w-7 text-right font-mono text-sm tabular-nums ${i < 3 ? "font-bold text-gold" : "text-fog-500"}`}>{i + 1}</span>
                    <Avatar url={r.avatar_url} name={r.display_name || r.username} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-fog-100">{r.display_name || r.username}</span>
                      <span className="block text-xs text-fog-500">@{r.username}</span>
                    </span>
                    <span className="font-display text-lg font-semibold tabular-nums text-fog-50">
                      {r.value}
                      <span className="text-xs font-normal text-fog-400">{unit}</span>
                    </span>
                  </Link>
                </li>
              ))}
      </ol>
    </div>
  );
}
