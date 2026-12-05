"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { startAccount, useAccount } from "@/lib/account/account";

/** Landing page after Google / email sign-in. Supabase finishes the sign-in from the URL. */
export function AuthCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const account = useAccount();
  const next = params.get("next") || "/profile";
  const error = params.get("error_description") || params.get("error");

  useEffect(() => startAccount(), []);
  useEffect(() => {
    if (account.status === "signed-in") router.replace(next.startsWith("/") ? next : "/profile");
  }, [account.status, next, router]);

  if (error) return <p className="text-danger">Sign-in failed: {error}</p>;
  if (account.status === "signed-out") return <p className="text-fog-300">The sign-in link didn&apos;t work or has expired. <a className="text-azure-300" href="/login">Try again</a>.</p>;
  return <p className="text-fog-300">Signing you in…</p>;
}
