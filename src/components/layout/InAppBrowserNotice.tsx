"use client";

import { useState, useSyncExternalStore } from "react";
import { useAccount } from "@/lib/account/account";

/** Browsers built into apps (WhatsApp, Instagram, Facebook, Telegram, Gmail…). They keep their own storage, so a sign-in from Chrome doesn't carry over. */
export function inAppBrowser(ua: string): "android" | "ios" | null {
  const android = /Android/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua);
  const embedded =
    /; wv\)|FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|Snapchat|LinkedInApp|GSA\/|Twitter/i.test(ua) ||
    (ios && !/Safari\//.test(ua) && /AppleWebKit/.test(ua));
  if (!embedded) return null;
  return android ? "android" : ios ? "ios" : null;
}

const noop = () => () => {};

/** Tells players in an app's built-in browser to open the site in Chrome / Safari, where they are signed in. */
export function InAppBrowserNotice() {
  const kind = useSyncExternalStore(noop, () => inAppBrowser(navigator.userAgent), () => null);
  const account = useAccount();
  const [hidden, setHidden] = useState(false);
  if (!kind || hidden || account.status === "signed-in" || account.status === "disabled") return null;

  const here = typeof window === "undefined" ? "" : window.location.href;
  const url = new URL(here || "https://example.com");
  const chrome = `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here)};end`;

  return (
    <div className="border-b border-gold/30 bg-gold/10 px-4 py-2.5 text-sm text-fog-100" role="note" data-testid="in-app-notice">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <p className="min-w-0 flex-1">
          {kind === "android" ? "You're in an app's built-in browser, so you're not signed in here." : "You're in an app's built-in browser. Tap ••• or the share button and choose Open in Safari to stay signed in."}
        </p>
        {kind === "android" && (
          <a href={chrome} className="shrink-0 rounded-lg bg-azure-500 px-3 py-1.5 font-medium text-white">
            Open in Chrome
          </a>
        )}
        <button type="button" onClick={() => setHidden(true)} className="shrink-0 px-1 text-fog-400" aria-label="Dismiss">
          ✕
        </button>
      </div>
    </div>
  );
}
