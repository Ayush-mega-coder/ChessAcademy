"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, ADSENSE_SLOT, ADS_ON, showsAd } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** One responsive AdSense display unit. Renders nothing until ads are configured (see src/lib/ads.ts). */
function AdUnit({ path, className }: { path: string; className: string }) {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getAttribute("data-adsbygoogle-status")) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Blocked by an ad blocker, or the script failed to load: leave the box empty.
    }
  }, [path]);

  return (
    <div className={`ad-slot ${className}`} data-testid="ad-slot">
      <p className="mb-1 text-center text-[10px] uppercase tracking-[0.2em] text-fog-500">Advertisement</p>
      <ins
        ref={ref}
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT ?? undefined}
        data-ad-slot={ADSENSE_SLOT ?? undefined}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}

/** Pages that already have an ad between two sections (InPageAd). One ad per page is enough. */
const hasInPageAd = (path: string) => /^\/(articles|openings)\/[^/]+/.test(path);

/** Shows an ad above the footer on reading pages only (never next to a board you play on). */
export function AdSlot() {
  const path = usePathname() ?? "/";
  if (!ADS_ON || !showsAd(path) || hasInPageAd(path)) return null;
  // key=path: a fresh unit on each page, since AdSense fills each <ins> only once.
  return <AdUnit key={path} path={path} className="mx-auto mt-16 w-full max-w-5xl px-4 sm:px-6 lg:px-8" />;
}

/** The same ad unit between two sections of a long page, in place of the one above the footer. Put it well away from boards, buttons and forms. */
export function InPageAd() {
  const path = usePathname() ?? "/";
  if (!ADS_ON || !showsAd(path)) return null;
  return <AdUnit key={path} path={path} className="my-12" />;
}
