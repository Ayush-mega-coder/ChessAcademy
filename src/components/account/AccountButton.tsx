"use client";

import Link from "next/link";
import { useEffect } from "react";
import { startAccount, useAccount } from "@/lib/account/account";
import { Avatar } from "./Avatar";

/** Sign-in button or the player's avatar, for the top bar. Also starts the account session. */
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
  const p = account.profile;
  return (
    <Link href={p ? `/u/${p.username}` : "/settings"} className="rounded-full transition hover:ring-2 hover:ring-azure-400/50" aria-label="Your profile" data-testid="account-avatar">
      <Avatar url={p?.avatar_url} name={p?.display_name || p?.username || "Me"} size={36} />
    </Link>
  );
}
