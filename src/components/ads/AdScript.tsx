"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ADSENSE_CLIENT, showsAd } from "@/lib/ads";

const ID = "adsense-script";

/**
 * Loads AdSense on reading pages only. Tools, boards and account pages don't carry the ad code.
 * It waits until the page itself has loaded, so ads never slow down the first view.
 */
export function AdScript() {
  const path = usePathname() ?? "/";
  const wanted = Boolean(ADSENSE_CLIENT) && showsAd(path);

  useEffect(() => {
    if (!wanted) return;
    const add = () => {
      if (document.getElementById(ID)) return;
      const s = document.createElement("script");
      s.id = ID;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      document.head.appendChild(s);
    };
    if (document.readyState === "complete") {
      add();
      return;
    }
    window.addEventListener("load", add, { once: true });
    return () => window.removeEventListener("load", add);
  }, [wanted]);

  return null;
}
