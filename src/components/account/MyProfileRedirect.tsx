"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "@/lib/account/account";

export function MyProfileRedirect() {
  const account = useAccount();
  const router = useRouter();
  useEffect(() => {
    if (account.status === "signed-in" && account.profile) router.replace(`/u/${account.profile.username}`);
    if (account.status === "signed-out") router.replace("/login?next=/profile");
    if (account.status === "disabled") router.replace("/dashboard");
  }, [account, router]);
  return <p className="text-center text-fog-300">Loading your profile…</p>;
}
