import { Suspense } from "react";
import { AuthCallback } from "@/components/account/AuthCallback";

export const metadata = { title: "Signing in", robots: { index: false } };

export default function CallbackPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <Suspense fallback={<p className="text-fog-300">Signing you in…</p>}>
        <AuthCallback />
      </Suspense>
    </div>
  );
}
