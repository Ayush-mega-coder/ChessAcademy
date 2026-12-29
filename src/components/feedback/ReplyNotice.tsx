"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { markRepliesSeen, useFeedbackSync, useMyFeedback } from "@/lib/feedback/mine";
import { isUnread } from "@/lib/feedback/rules";

/** Bar under the menu that tells people their feedback was answered. */
export function ReplyNotice() {
  useFeedbackSync();
  const pathname = usePathname();
  const unread = useMyFeedback().items.filter(isUnread);
  if (!unread.length || pathname === "/feedback") return null;
  const [first] = unread;
  const thing = first.kind === "suggestion" ? "suggestion" : first.kind === "bug" ? "bug report" : "message";
  const text = unread.length > 1 ? `You have ${unread.length} replies to your feedback.` : first.done ? `Your ${thing} is done!` : `We replied to your ${thing}.`;

  return (
    <div className="border-b border-azure-400/30 bg-azure-500/15 px-4 py-2.5 text-sm text-fog-50" role="status" data-testid="reply-notice">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <p className="min-w-0 flex-1">{text}</p>
        <Link href="/feedback" className="shrink-0 rounded-lg bg-azure-500 px-3 py-1.5 font-medium text-white hover:bg-azure-400">See reply</Link>
        <button type="button" onClick={() => void markRepliesSeen(unread)} className="shrink-0 px-1 text-fog-300 hover:text-fog-50" aria-label="Dismiss">✕</button>
      </div>
    </div>
  );
}
