"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { accountActions, useAccount } from "@/lib/account/account";
import { DEFAULT_RETURN, safePath } from "@/lib/account/returnTo";
import { Button } from "@/components/ui/Button";

export function LoginPanel() {
  const account = useAccount();
  const router = useRouter();
  const next = safePath(useSearchParams().get("next")) ?? DEFAULT_RETURN;
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (account.status === "signed-in") router.replace(next);
  }, [account.status, next, router]);

  // Back from Google's page: browsers restore this page as it was, with its buttons still switched off.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  if (account.status === "disabled") {
    return (
      <p className="text-sm text-fog-300">
        Accounts aren&apos;t switched on for this site yet. Your progress is still saved in this browser.
      </p>
    );
  }

  const google = async () => {
    setBusy(true);
    setError(null);
    const { error } = await accountActions.signInWithGoogle(next);
    if (error) {
      setError(error);
      setBusy(false);
    }
  };

  const emailLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await accountActions.signInWithEmail(email.trim(), next);
    setBusy(false);
    if (error) setError(error);
    else setSent(true);
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={google}
        disabled={busy}
        data-testid="google-sign-in"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white text-sm font-semibold text-ink-900 transition hover:bg-fog-100 disabled:opacity-50"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.3 6.6 2.3 12s4.3 9.8 9.7 9.8c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z" />
        </svg>
        Continue with Google
      </button>
      <div className="flex items-center gap-3 text-xs text-fog-500">
        <span className="h-px flex-1 bg-white/10" /> or use your email <span className="h-px flex-1 bg-white/10" />
      </div>
      {sent ? (
        <div className="rounded-xl bg-success/10 p-4 text-sm text-success ring-1 ring-success/30">
          <p>Check your inbox — we sent a sign-in link to {email}.</p>
          <button type="button" onClick={() => setSent(false)} className="mt-2 text-azure-300 hover:text-azure-200">
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={emailLink} className="space-y-2">
          <label htmlFor="email" className="sr-only">Email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-xl bg-ink-900/80 px-4 text-sm text-fog-100 ring-1 ring-white/10 focus:outline-none focus:ring-azure-400"
          />
          <Button type="submit" variant="secondary" className="w-full" disabled={busy || !email}>
            Email me a sign-in link
          </Button>
        </form>
      )}
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <p className="text-center text-xs text-fog-500">
        Your progress in this browser moves into your account when you sign in. <Link href="/" className="text-azure-300">Keep playing without an account</Link>
      </p>
    </div>
  );
}
