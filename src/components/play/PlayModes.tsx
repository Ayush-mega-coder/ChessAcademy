"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { fetchSeeks } from "@/lib/online/client";

type Mode = "computer" | "online" | "friend";

const MODES: { id: Mode; href: string; icon: string; title: string; text: string }[] = [
  { id: "computer", href: "/play", icon: "knight", title: "Computer", text: "Starts right away" },
  { id: "online", href: "/play/online", icon: "bolt", title: "Play online", text: "Find an opponent" },
  { id: "friend", href: "/play/friend", icon: "users", title: "Friend", text: "Send a link" },
];

/** Switches between the ways to play. "Play online" first says that few players are around. */
export function PlayModes({ current }: { current: Mode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [waiting, setWaiting] = useState<number | null>(null);

  const ask = () => {
    setWaiting(null);
    dialog.current?.showModal();
    void fetchSeeks().then((s) => setWaiting(s?.length ?? null));
  };
  const go = (href: string) => {
    dialog.current?.close();
    if (href !== MODES.find((m) => m.id === current)?.href) router.push(href);
  };

  return (
    <>
      <nav aria-label="Ways to play" className="mt-6 grid grid-cols-3 gap-2 sm:max-w-2xl">
        {MODES.map((m) => {
          const on = m.id === current;
          const cls = `flex flex-col items-center gap-1 rounded-xl px-2 py-3 text-center ring-1 transition sm:flex-row sm:gap-3 sm:px-4 sm:text-left ${
            on ? "bg-azure-500/20 ring-azure-400/50" : "bg-ink-800/60 ring-white/10 hover:ring-azure-400/30"
          }`;
          const inner = (
            <>
              <Icon name={m.icon} className="h-5 w-5 shrink-0 text-azure-300" />
              <span>
                <span className="block text-sm font-semibold text-fog-50">{m.title}</span>
                <span className="block text-xs text-fog-400">{m.text}</span>
              </span>
            </>
          );
          return m.id === "online" && !on ? (
            <button key={m.id} type="button" className={cls} onClick={ask} data-testid="mode-online">
              {inner}
            </button>
          ) : (
            <Link key={m.id} href={m.href} aria-current={on ? "page" : undefined} className={cls} data-testid={`mode-${m.id}`}>
              {inner}
            </Link>
          );
        })}
      </nav>

      <dialog
        ref={dialog}
        aria-labelledby="few-players-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-ink-800 p-0 text-fog-300 ring-1 ring-white/10 backdrop:bg-ink-950/70 backdrop:backdrop-blur-sm"
        data-testid="few-players"
      >
        <div className="p-6">
          <h2 id="few-players-title" className="font-display text-2xl font-semibold text-fog-50">Few players are online</h2>
          <p className="mt-2 text-sm leading-relaxed">
            64 Squares is still growing, so finding an opponent can take a while, and sometimes nobody is around. The computer is always ready to play.
          </p>
          {waiting !== null && waiting > 0 && (
            <p className="mt-3 rounded-lg bg-success/10 px-3 py-2 text-sm text-fog-50 ring-1 ring-success/30">
              {waiting === 1 ? "1 player is" : `${waiting} players are`} waiting for a game right now.
            </p>
          )}
          <div className="mt-5 grid gap-2">
            <Button size="lg" onClick={() => go("/play")} data-testid="choose-computer">
              <Icon name="knight" className="h-5 w-5" /> Play the computer
            </Button>
            <Button variant="secondary" size="lg" onClick={() => go("/play/online")} data-testid="choose-online">
              Look for a player anyway
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
