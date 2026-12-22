import { Suspense } from "react";
import { ProfileView } from "@/components/account/ProfileView";

export const metadata = { title: "Player profile", robots: { index: false, follow: true } };

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-ink-700/40" />}>
        <ProfileView params={params} />
      </Suspense>
    </div>
  );
}
