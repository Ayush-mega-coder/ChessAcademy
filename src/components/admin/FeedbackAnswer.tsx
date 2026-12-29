"use client";

import { useState } from "react";
import { supabase } from "@/lib/account/supabase";
import { MAX_REPLY, replyMailto } from "@/lib/feedback/rules";
import type { FeedbackItem } from "@/lib/stats/admin";
import { Button } from "@/components/ui/Button";

type Answered = Pick<FeedbackItem, "reply" | "done" | "answered_at" | "seen_at">;

/** The answer under one message on /admin: what was sent, whether they saw it, and a form to write or change it. */
export function FeedbackAnswer({ item }: { item: FeedbackItem }) {
  const [saved, setSaved] = useState<Answered>(item);
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState(item.reply ?? "");
  const [done, setDone] = useState(Boolean(item.done));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answered = Boolean(saved.answered_at);
  const mail = replyMailto(item.contact, item.message, saved.reply ?? "", Boolean(saved.done)) ?? replyMailto(item.email, item.message, saved.reply ?? "", Boolean(saved.done));

  const send = async (next: { reply: string; done: boolean }) => {
    setBusy(true);
    setError(null);
    try {
      const token = (await supabase()?.auth.getSession())?.data.session?.access_token;
      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify({ id: item.id, ...next }),
      });
      const body = (await res.json().catch(() => null)) as (Answered & { error?: string }) | null;
      if (!res.ok || !body) return setError(body?.error ?? "Couldn't save the reply. Try again.");
      setSaved(body);
      setReply(body.reply ?? "");
      setDone(Boolean(body.done));
      setOpen(false);
    } catch {
      setError("Network problem — check your connection.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2">
      {answered && !open && (
        <div className="rounded-xl bg-azure-500/10 p-3 ring-1 ring-azure-400/20" data-testid="admin-reply">
          <p className="text-xs text-fog-400">
            {saved.done && <span className="font-semibold text-success">Done ✓ · </span>}
            {item.reachable === false ? "They can't see this on the site" : saved.seen_at ? "Seen by them" : "Not seen yet"}
          </p>
          {saved.reply && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-fog-100">{saved.reply}</p>}
        </div>
      )}
      {open ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send({ reply, done });
          }}
        >
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            maxLength={MAX_REPLY}
            autoFocus
            placeholder="Write your reply…"
            aria-label="Your reply"
            className="w-full rounded-lg bg-ink-900/70 px-3 py-2 text-sm text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400"
          />
          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-fog-200">
            <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} className="accent-azure-500" />
            Mark as done
          </label>
          <div className="flex gap-2">
            <Button size="sm" type="submit" disabled={busy || (!reply.trim() && !done && !answered)}>
              {busy ? "Saving…" : !reply.trim() && !done && answered ? "Remove reply" : "Send reply"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setOpen(false);
                setReply(saved.reply ?? "");
                setDone(Boolean(saved.done));
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>{answered ? "Edit reply" : "Reply"}</Button>
          {!saved.done && <Button size="sm" variant="ghost" onClick={() => void send({ reply: saved.reply ?? "", done: true })} disabled={busy}>Mark as done</Button>}
          {mail && <a href={mail} className="px-2 text-sm text-azure-300 hover:text-azure-200">Email them</a>}
          {item.reachable === false && !answered && (
            <span className="text-xs text-fog-500">{mail ? "Sent before replies existed: use email." : "Sent signed out before replies existed, so they can't be reached."}</span>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
