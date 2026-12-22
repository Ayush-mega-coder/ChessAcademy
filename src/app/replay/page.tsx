import { Suspense } from "react";
import { ReplayView } from "@/components/account/ReplayView";

export const metadata = { title: "Game replay", robots: { index: false, follow: true } };

export default function ReplayPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink-700/40" />}>
        <ReplayView />
      </Suspense>
    </div>
  );
}
