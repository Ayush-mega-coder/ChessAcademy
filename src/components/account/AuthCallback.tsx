"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { startAccount, useAccount } from "@/lib/account/account";
import { DEFAULT_RETURN, readReturnTo, safePath } from "@/lib/account/returnTo";

/** Landing page after Google / email sign-in. Supabase finishes the sign-in from the URL. */
export function AuthCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const account = useAccount();
  // Sign-in links emailed before the page was remembered in the browser still carry ?next=.
  const linkNext = safePath(params.get("next"));
  const error = params.get("error_description") || params.get("error");

  useEffect(() => startAccount(), []);
  useEffect(() => {
    if (account.status === "signed-in") router.replace(linkNext ?? readReturnTo() ?? DEFAULT_RETURN);
  }, [account.status, linkNext, router]);

  if (error) return <p className="text-danger">Sign-in failed: {error}</p>;
  if (account.status === "signed-out") return <p className="text-fog-300">The sign-in link didn&apos;t work or has expired. <a className="text-azure-300" href={`/login?next=${encodeURIComponent(linkNext ?? readReturnTo() ?? DEFAULT_RETURN)}`}>Try again</a>.</p>;
  return <p className="text-fog-300">Signing you in…</p>;
}
