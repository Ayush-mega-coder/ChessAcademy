"use client";

import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, showsAd } from "@/lib/ads";

/** Loads AdSense on reading pages only. Tools, boards and account pages don't carry the ad code. */
export function AdScript() {
  const path = usePathname() ?? "/";
  if (!ADSENSE_CLIENT || !showsAd(path)) return null;
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}
