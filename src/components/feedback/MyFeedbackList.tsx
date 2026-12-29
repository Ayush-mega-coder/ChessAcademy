"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/lib/account/account";
import { markRepliesSeen, refreshMyFeedback, useMyFeedback } from "@/lib/feedback/mine";
import { isUnread } from "@/lib/feedback/rules";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const day = (iso: string) => new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });

/** Everything this visitor sent, with the replies. Opening it marks the replies as seen. */
export function MyFeedbackList() {
  const { status, items } = useMyFeedback();
  const account = useAccount();
  // Replies that were unread when this page showed them: they keep their "New" label until the next visit.
  const [fresh, setFresh] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const unread = items.filter(isUnread);
    if (!unread.length) return;
    queueMicrotask(() => {
      setFresh((old) => new Set([...old, ...unread.map((f) => f.id)]));
      void markRepliesSeen(unread);
    });
  }, [items]);

  if (status === "loading") return <div className="h-40 animate-pulse rounded-2xl bg-ink-700/40" />;
  if (status === "error")
    return (
      <div className="glass rounded-2xl p-5">
        <p className="text-sm text-fog-200">Couldn&apos;t load your messages. Please try again.</p>
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => void refreshMyFeedback()}>Try again</Button>
      </div>
    );
  if (!items.length)
    return (
      <div className="glass rounded-2xl p-5 text-sm text-fog-300" data-testid="my-feedback-empty">
        <p>You haven&apos;t sent anything yet. Use the box below, and any reply will show up here.</p>
        {account.status === "signed-out" && (
          <p className="mt-2">
            Sent something while signed in? <Link href="/login?next=/feedback" className="text-azure-300 hover:text-azure-200">Sign in</Link> to see it.
          </p>
        )}
      </div>
    );

  return (
    <ul className="space-y-4" data-testid="my-feedback">
      {items.map((f) => (
        <li key={f.id} className="glass rounded-2xl p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-fog-400">
            <Badge tone={f.done ? "green" : f.reply ? "blue" : "neutral"}>{f.done ? "Done ✓" : f.reply ? "Replied" : "Sent"}</Badge>
            {fresh.has(f.id) && <Badge tone="gold">New</Badge>}
            <span>{day(f.created_at)}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm text-fog-100">{f.message}</p>
          {(f.reply || f.done) && (
            <div className="mt-4 rounded-xl bg-azure-500/10 p-4 ring-1 ring-azure-400/25">
              <p className="text-xs font-semibold text-azure-200">64 Squares{f.answered_at ? ` · ${day(f.answered_at)}` : ""}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-fog-50">{f.reply ?? "This is done. Thank you for telling us!"}</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
