import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginPanel } from "@/components/account/LoginPanel";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Sign in", description: "Create a free account to save your progress, rating and games.", robots: { index: false, follow: true } };

const PERKS = ["Progress saved on every device", "Public profile with rating and achievements", "Game history you can replay", "A place on the leaderboard"];

export default function LoginPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
      <div>
        <h1 className="font-display text-3xl font-semibold text-fog-50 sm:text-4xl">Save your chess journey</h1>
        <p className="mt-3 text-fog-300">Free account. Sign in once, train anywhere.</p>
        <ul className="mt-6 space-y-2.5">
          {PERKS.map((p) => (
            <li key={p} className="flex gap-2 text-sm text-fog-200">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-azure-400" /> {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="glass rounded-2xl p-6">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-ink-700/40" />}>
          <LoginPanel />
        </Suspense>
      </div>
    </div>
  );
}
