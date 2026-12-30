"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/account/Avatar";
import { Button, LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAccount } from "@/lib/account/account";
import { accountsEnabled } from "@/lib/account/supabase";
import { callOnline, fetchSeeks } from "@/lib/online/client";
import { SEEK_TIME_CONTROLS, getSeekTimeControl, type OpenSeek } from "@/lib/online/match";
import { seekActions, useSeek } from "@/lib/online/seek";
import { elapsed, useNow } from "@/lib/online/useNow";

const REFRESH_MS = 10_000;
/** After this long, say plainly that nobody seems to be around. */
const LONG_WAIT_MS = 45_000;

export function OnlineLobby() {
  const account = useAccount();
  const router = useRouter();
  const seek = useSeek();
  const [tc, setTc] = useState("10+0");
  const [any, setAny] = useState(true);
  const [open, setOpen] = useState<OpenSeek[] | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const searching = seek.status === "searching";
  const now = useNow(searching);
  const userId = account.status === "signed-in" ? account.userId : null;

  useEffect(() => {
    if (!accountsEnabled) return;
    let cancelled = false;
    const load = () => {
      if (document.visibilityState === "hidden") return;
      void fetchSeeks().then((s) => !cancelled && s && setOpen(s));
    };
    load();
    const t = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  if (!accountsEnabled) {
    return (
      <div className="glass mx-auto max-w-lg rounded-2xl p-6 text-center">
        <p className="font-display text-xl text-fog-50">Online play isn&apos;t switched on yet</p>
        <p className="mt-2 text-sm text-fog-300">You can play the computer in the meantime.</p>
        <LinkButton href="/play" className="mt-4">Play the computer</LinkButton>
      </div>
    );
  }

  const others = open?.filter((s) => s.userId !== userId) ?? [];
  const problem = error ?? (seek.status === "idle" ? seek.error : null);

  const join = async (s: OpenSeek) => {
    setJoining(s.id);
    setError(null);
    await seekActions.cancel(); // so nobody joins me while I join them
    const r = await callOnline("join", { gameId: s.id });
    if (r.game) return router.push(`/g/${r.game.id}`);
    setJoining(null);
    setError(r.error ?? "Couldn't join that game.");
    void fetchSeeks().then((list) => list && setOpen(list));
  };

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
      {searching ? (
        <section className="glass rounded-2xl p-6 text-center sm:p-8" data-testid="searching">
          <span className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-azure-500/20 text-azure-300 ring-1 ring-azure-400/40">
            <Icon name="users" className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-fog-50">Looking for an opponent…</h2>
          <p className="mt-1 text-sm text-fog-400">
            {getSeekTimeControl(seek.timeControl)?.label}
            {seek.any ? " or any other time" : ""} · <span className="tabular-nums">{elapsed(seek.startedAt, now)}</span>
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-fog-300">
            {now - seek.startedAt > LONG_WAIT_MS
              ? "Nobody seems to be around right now. Play the computer meanwhile: we'll keep looking and tell you if someone turns up."
              : "You can play the computer while you wait. We'll tell you as soon as someone turns up. Keep the site open."}
          </p>
          <div className="mx-auto mt-5 grid max-w-sm gap-2">
            <LinkButton href="/play" size="lg" data-testid="play-while-waiting">
              <Icon name="knight" className="h-5 w-5" /> Play the computer while you wait
            </LinkButton>
            <Button variant="ghost" onClick={() => void seekActions.cancel()} data-testid="cancel-search">Cancel search</Button>
          </div>
        </section>
      ) : (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Time control</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SEEK_TIME_CONTROLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTc(t.id)}
                aria-pressed={tc === t.id}
                className={`flex flex-col items-center rounded-xl px-3 py-3 ring-1 transition ${
                  tc === t.id ? "bg-azure-500/20 ring-azure-400/50" : "bg-ink-800/60 ring-white/10 hover:ring-azure-400/30"
                }`}
              >
                <span className="font-mono font-semibold text-fog-50">{t.label}</span>
                <span className="text-xs text-fog-400">{t.kind}</span>
              </button>
            ))}
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-fog-300">
            <input type="checkbox" checked={any} onChange={(e) => setAny(e.target.checked)} className="mt-0.5 h-4 w-4 accent-azure-500" data-testid="any-time" />
            <span>Also accept other time controls, to find someone sooner</span>
          </label>
          {account.status === "signed-in" ? (
            <Button
              size="lg"
              className="mt-5 w-full"
              disabled={seek.status === "matched" || joining !== null}
              onClick={() => {
                setError(null);
                seekActions.start(tc, any);
              }}
              data-testid="find-opponent"
            >
              <Icon name="bolt" className="h-5 w-5" /> {seek.status === "matched" ? "Opponent found…" : "Find an opponent"}
            </Button>
          ) : account.status === "loading" ? (
            <div className="mt-5 h-13 animate-pulse rounded-xl bg-ink-700/40" />
          ) : (
            <LinkButton href="/login?next=/play/online" size="lg" className="mt-5 w-full">Sign in to play online</LinkButton>
          )}
          {problem && <p className="mt-3 text-sm text-danger" role="alert">{problem}</p>}
        </section>
      )}

      <div className="space-y-6">
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-fog-50">Waiting for a game</h2>
          {others.length ? (
            <ul className="mt-3 divide-y divide-white/5" data-testid="open-seeks">
              {others.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                  <Avatar url={s.avatarUrl} name={s.name} size={32} />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-semibold text-fog-50">{s.name}</span>
                    <span className="block text-xs text-fog-400">
                      {s.timeControl}
                      {s.elo != null ? ` · Elo ${s.elo}` : ""}
                    </span>
                  </span>
                  {userId && (
                    <Button size="sm" disabled={joining !== null} onClick={() => void join(s)} data-testid="join-seek">
                      {joining === s.id ? "Joining…" : "Play"}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-fog-400" data-testid="nobody-waiting">{open ? "Nobody else is waiting right now." : "Checking who's here…"}</p>
          )}
        </section>
        {!searching && (
          <section className="rounded-2xl bg-gold/10 p-5 text-sm leading-relaxed text-fog-200 ring-1 ring-gold/30" role="note">
            <p className="font-semibold text-fog-50">Few players are online</p>
            <p className="mt-1">64 Squares is still growing, so finding an opponent can take a while. The computer is always ready.</p>
            <LinkButton href="/play" variant="secondary" className="mt-3 w-full">Play the computer</LinkButton>
          </section>
        )}
      </div>
    </div>
  );
}
