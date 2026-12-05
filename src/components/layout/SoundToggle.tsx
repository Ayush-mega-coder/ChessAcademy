"use client";

import { useSyncExternalStore } from "react";
import { isSoundEnabled, setSoundEnabled, subscribeSound } from "@/lib/sound/sounds";

/** Speaker button that turns board sounds on and off (remembered on this device). */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSyncExternalStore(subscribeSound, isSoundEnabled, () => true);
  return (
    <button
      type="button"
      onClick={() => setSoundEnabled(!on)}
      className={`shrink-0 rounded-lg p-2 text-fog-300 transition hover:bg-white/5 hover:text-fog-50 ${className}`}
      aria-label={on ? "Mute sounds" : "Turn sounds on"}
      aria-pressed={on}
      title={on ? "Sound on" : "Sound off"}
      data-testid="sound-toggle"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity="0.15" />
        {on ? (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
          </>
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
    </button>
  );
}
