"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { startAccount, takeStraySignIn, useAccount } from "@/lib/account/account";
import { readReturnTo } from "@/lib/account/returnTo";

/** If Supabase sent a sign-in to the home page instead of /auth/callback, carry on to the page they came from. */
export function SignInReturn() {
  const { status } = useAccount();
  const router = useRouter();
  useEffect(() => startAccount(), []);
  useEffect(() => {
    if (status !== "signed-in" || !takeStraySignIn()) return;
    const next = readReturnTo();
    if (next) router.replace(next);
  }, [status, router]);
  return null;
}
