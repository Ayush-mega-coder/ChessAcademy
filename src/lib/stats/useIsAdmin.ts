"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/account/supabase";

const cache = new Map<string, boolean>();

/** Whether the signed-in player is the site admin (asks the server once per session). */
export function useIsAdmin(userId: string | null): boolean {
  const [result, setResult] = useState<{ id: string; admin: boolean } | null>(null);
  useEffect(() => {
    if (!userId) return;
    if (cache.has(userId)) {
      const admin = cache.get(userId)!;
      queueMicrotask(() => setResult({ id: userId, admin }));
      return;
    }
    let cancelled = false;
    void (async () => {
      const token = (await supabase()?.auth.getSession())?.data.session?.access_token;
      if (!token) return;
      const res = await fetch("/api/admin/stats?check=1", { headers: { authorization: `Bearer ${token}` } }).catch(() => null);
      const admin = res?.status === 204;
      cache.set(userId, admin);
      if (!cancelled) setResult({ id: userId, admin });
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);
  return Boolean(userId && result?.id === userId && result.admin);
}
