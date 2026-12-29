"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { accountsEnabled, supabase } from "@/lib/account/supabase";
import { useAccount } from "@/lib/account/account";
import { callOnline } from "@/lib/online/client";
import { TIME_CONTROLS, colorOf, describeTimeControl, sideToMove, type OnlineGameRow } from "@/lib/online/rules";

type ColorChoice = "w" | "random" | "b";

export function FriendLobby() {
  const account = useAccount();
  const router = useRouter();
  const [tc, setTc] = useState("10+0");
  const [color, setColor] = useState<ColorChoice>("random");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<OnlineGameRow[] | null>(null);

  const userId = account.status === "signed-in" ? account.userId : null;

  useEffect(() => {
    const sb = supabase();
    if (!sb || !userId) return;
    let cancelled = false;
    void sb
      .from("online_games")
      .select("*")
      .or(`white_id.eq.${userId},black_id.eq.${userId}`)
      .in("status", ["waiting", "active"])
      .order("updated_at", { ascending: false })
      .limit(10)
      .then(({ data }) => !cancelled && setOpen((data as OnlineGameRow[] | null) ?? []));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Coming back from a created game: the button must work again.
  useEffect(() => () => setBusy(false), []);

  const create = async () => {
    setBusy(true);
    setError(null);
    const r = await callOnline("create", { timeControl: tc, color });
    if (r.error || !r.game) {
      setBusy(false);
      setError(r.error ?? "Couldn't create the game.");
      return;
    }
    router.push(`/g/${r.game.id}`);
  };

  if (!accountsEnabled) {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-6 text-center">
        <p className="font-display text-xl text-fog-50">Online play isn&apos;t switched on yet</p>
        <p className="mt-2 text-sm text-fog-300">It needs player accounts. See docs/ONLINE_PLAY_SETUP.md.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.3fr_1fr]">
      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-fog-50">Time control</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TIME_CONTROLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTc(t.id)}
              aria-pressed={tc === t.id}
              data-testid={`tc-${t.id}`}
              className={`flex flex-col items-center rounded-xl px-3 py-3 ring-1 transition ${
                tc === t.id ? "bg-azure-500/20 ring-azure-400/50" : "bg-ink-800/60 ring-white/10 hover:ring-azure-400/30"
              }`}
            >
              <span className="font-mono font-semibold text-fog-50">{t.label}</span>
              <span className="text-xs text-fog-400">{t.kind}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-fog-500">Minutes per player + seconds added after each move.</p>
      </section>

      <section className="glass flex flex-col rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-fog-50">Play as</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              ["w", "White"],
              ["random", "Random"],
              ["b", "Black"],
            ] as const
          ).map(([c, label]) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-pressed={color === c}
              className={`flex flex-col items-center gap-2 rounded-xl py-3 text-sm ring-1 transition ${
                color === c ? "bg-azure-500/20 text-fog-50 ring-azure-400/50" : "bg-ink-800/60 text-fog-300 ring-white/10 hover:ring-azure-400/30"
              }`}
            >
              <span
                className={`h-7 w-7 rounded-full ring-1 ring-white/30 ${
                  c === "w" ? "bg-white" : c === "b" ? "bg-ink-950" : "bg-gradient-to-r from-white from-50% to-ink-950 to-50%"
                }`}
              />
              {label}
            </button>
          ))}
        </div>
        {account.status === "signed-in" ? (
          <Button size="lg" className="mt-6 w-full lg:mt-auto" onClick={() => void create()} disabled={busy} data-testid="create-online-game">
            <Icon name="users" className="h-5 w-5" /> {busy ? "Creating…" : "Create game & get invite link"}
          </Button>
        ) : account.status === "loading" ? (
          <div className="mt-6 h-13 animate-pulse rounded-xl bg-ink-700/40 lg:mt-auto" />
        ) : (
          <div className="mt-6 lg:mt-auto">
            <p className="mb-2 text-sm text-fog-300">Sign in so your friend knows who they&apos;re playing.</p>
            <LinkButton href="/login?next=/play/friend" size="lg" className="w-full">Sign in to play</LinkButton>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
      </section>

      {open && open.length > 0 && (
        <section className="glass rounded-2xl p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-fog-50">Your open games</h2>
          <ul className="mt-3 divide-y divide-white/5">
            {open.map((g) => {
              const mine = colorOf(g, userId);
              const yourMove = g.status === "active" && mine === sideToMove(g);
              return (
                <li key={g.id}>
                  <Link href={`/g/${g.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-azure-200">
                    <span className="text-fog-100">
                      {describeTimeControl(g)} · you play {mine === "w" ? "White" : "Black"}
                    </span>
                    <span className={yourMove ? "font-semibold text-azure-300" : "text-fog-400"}>
                      {g.status === "waiting" ? "Waiting for friend" : yourMove ? "Your move" : `${g.moves.length} moves`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
