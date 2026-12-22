import type { Metadata } from "next";
import { Suspense } from "react";
import { OnlineGameView } from "@/components/online/OnlineGameView";

export const metadata: Metadata = {
  title: "Online game",
  description: "A live chess game on 64 Squares. Open the link to join or watch.",
  robots: { index: false, follow: true },
};

export default function OnlineGamePage({ params }: PageProps<"/g/[id]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink-700/40" />}>
        <OnlineGameView params={params} />
      </Suspense>
    </div>
  );
}
