"use client";

import { Button } from "@/components/ui/Button";
import type { MoveInput } from "@/lib/chess/moves";

/** First / previous / next / last buttons for a game in progress, with a line about the view or the premove. */
export function MoveNav({
  ply,
  total,
  goTo,
  premove,
  canPremove = false,
  onCancelPremove,
}: {
  ply: number;
  total: number;
  goTo: (ply: number) => void;
  premove?: MoveInput | null;
  canPremove?: boolean;
  onCancelPremove?: () => void;
}) {
  const link = "font-semibold text-azure-300 hover:text-azure-200";
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        <Button variant="secondary" size="sm" onClick={() => goTo(0)} disabled={ply === 0} aria-label="First move" data-testid="nav-first"><span className="text-xl leading-none">«</span></Button>
        <Button variant="secondary" size="sm" onClick={() => goTo(ply - 1)} disabled={ply === 0} aria-label="Previous move" data-testid="nav-prev"><span className="text-xl leading-none">‹</span></Button>
        <Button variant="secondary" size="sm" onClick={() => goTo(ply + 1)} disabled={ply === total} aria-label="Next move" data-testid="nav-next"><span className="text-xl leading-none">›</span></Button>
        <Button variant="secondary" size="sm" onClick={() => goTo(total)} disabled={ply === total} aria-label="Current position" data-testid="nav-last"><span className="text-xl leading-none">»</span></Button>
      </div>
      {/* Always takes one line, so the buttons below don't jump. */}
      <p className="mt-1.5 flex h-5 items-center gap-2 text-xs text-fog-400" data-testid="nav-note">
        {ply < total ? (
          <>
            {ply === 0 ? "Viewing the start" : `Viewing move ${ply} of ${total}`}
            <button type="button" className={link} onClick={() => goTo(total)}>Back to game</button>
          </>
        ) : premove ? (
          <>
            Premove: {premove.from} → {premove.to}
            <button type="button" className={link} onClick={onCancelPremove} data-testid="cancel-premove">Cancel</button>
          </>
        ) : canPremove ? (
          "Move now to set a premove"
        ) : null}
      </p>
    </div>
  );
}
