"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { accountActions, startAccount, useAccount } from "@/lib/account/account";
import { useMyFeedback } from "@/lib/feedback/mine";
import { isUnread } from "@/lib/feedback/rules";
import { Avatar } from "./Avatar";

/** Sign-in button or the player's account menu, for the top bar. Also starts the account session. */
export function AccountButton() {
  const account = useAccount();
  useEffect(() => startAccount(), []);

  if (account.status === "disabled") return null;
  if (account.status === "loading") return <span className="h-9 w-9 animate-pulse rounded-full bg-ink-700" aria-hidden="true" />;
  if (account.status === "signed-out") {
    return (
      <Link href="/login" className="shrink-0 whitespace-nowrap rounded-xl bg-azure-500/15 px-2.5 py-1.5 text-sm font-medium sm:px-3 sm:py-2 text-azure-200 ring-1 ring-azure-400/30 transition hover:bg-azure-500/25" data-testid="sign-in">
        Sign in
      </Link>
    );
  }
  return <AccountMenu />;
}

/** The player's picture; tapping it opens a small menu with their profile and Sign out. */
function AccountMenu() {
  const { profile: p, email } = useAccount();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const name = p?.display_name || p?.username || "Me";
  const replies = useMyFeedback().items.filter(isUnread).length;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const signOut = async () => {
    setBusy(true);
    try {
      await accountActions.signOut();
      router.replace("/");
    } finally {
      setBusy(false);
    }
  };

  const item = "block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition hover:bg-white/5 disabled:opacity-50";
  return (
    <div
      ref={root}
      className="relative shrink-0"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`relative block rounded-full transition hover:ring-2 hover:ring-azure-400/50 ${open ? "ring-2 ring-azure-400/70" : ""}`}
        aria-label={replies ? "Your account, new reply to your feedback" : "Your account"}
        aria-expanded={open}
        aria-controls="account-menu"
        data-testid="account-avatar"
      >
        <Avatar url={p?.avatar_url} name={name} size={36} />
        {replies > 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-danger ring-2 ring-ink-900" aria-hidden="true" />}
      </button>
      {open && (
        <div id="account-menu" className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl bg-ink-800 p-2 shadow-2xl shadow-black/60 ring-1 ring-white/10 animate-pop" data-testid="account-menu">
          <div className="border-b border-white/10 px-3 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-semibold text-fog-50">{name}</p>
            {email && <p className="truncate text-xs text-fog-400">{email}</p>}
          </div>
          <div className="pt-1.5">
            {p && (
              <Link href={`/u/${p.username}`} onClick={() => setOpen(false)} className={`${item} text-fog-100`}>
                View profile
              </Link>
            )}
            <Link href="/settings" onClick={() => setOpen(false)} className={`${item} text-fog-100`}>
              Edit profile
            </Link>
            <Link href="/feedback" onClick={() => setOpen(false)} className={`${item} text-fog-100`}>
              My feedback{replies > 0 && <span className="ml-2 rounded-md bg-danger/20 px-1.5 py-0.5 text-xs text-danger">{replies} new</span>}
            </Link>
            <button type="button" onClick={() => void signOut()} disabled={busy} className={`${item} text-danger`} data-testid="sign-out">
              {busy ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
