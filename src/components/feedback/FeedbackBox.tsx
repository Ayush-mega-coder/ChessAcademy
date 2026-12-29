"use client";

import { useState } from "react";

import Link from "next/link";
import { useAccount } from "@/lib/account/account";
import { feedbackHeaders, guestKey, refreshMyFeedback } from "@/lib/feedback/mine";
import { Button } from "@/components/ui/Button";

const KINDS = [
  { id: "suggestion", label: "Suggestion" },
  { id: "bug", label: "Bug" },
  { id: "other", label: "Other" },
] as const;

const inputClass =
  "w-full rounded-lg bg-ink-900/70 px-3 py-2 text-sm text-fog-100 ring-1 ring-white/10 placeholder:text-fog-500 focus:outline-none focus:ring-azure-400";

/** Footer box where visitors send feedback or ideas. Saved via /api/feedback and listed on /admin. */
export function FeedbackBox({ className = "", folded = false }: { className?: string; /** Show only a button until it is pressed. */ folded?: boolean }) {
  const [open, setOpen] = useState(!folded);
  const signedIn = useAccount().status === "signed-in";
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("suggestion");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<{ s: "idle" | "sending" | "sent" } | { s: "error"; text: string }>({ s: "idle" });

  const send = async () => {
    if (message.trim().length < 3) {
      setState({ s: "error", text: "Write a little more first." });
      return;
    }
    setState({ s: "sending" });
    try {
      const headers = await feedbackHeaders();
      const key = headers.authorization ? null : guestKey(true);
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify({ kind, message, contact, path: window.location.pathname, website, guestKey: key }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setState({ s: "error", text: err?.error ?? "Couldn't send right now — please try again later." });
        return;
      }
      setMessage("");
      setContact("");
      setState({ s: "sent" });
      void refreshMyFeedback();
    } catch {
      setState({ s: "error", text: "Network problem — check your connection." });
    }
  };

  return (
    <div id="feedback" className={`rounded-2xl bg-ink-800/60 p-5 ring-1 ring-white/10 ${className}`} data-testid="feedback-box">
      <p className="font-semibold text-fog-50">Feedback &amp; suggestions</p>
      <p className="mt-1 text-sm leading-relaxed text-fog-400">Found a bug or have an idea for 64 Squares? Tell us.</p>
      {!open ? (
        <Button size="sm" variant="secondary" className="mt-4" onClick={() => setOpen(true)} data-testid="feedback-open">Write to us</Button>
      ) : state.s === "sent" ? (
        <div className="mt-4 space-y-3">
          <p role="status" className="text-sm text-success">Thanks — your message was sent!</p>
          <p className="text-sm text-fog-300">
            When we reply, you&apos;ll see it here on the site{signedIn ? "" : ", in this browser"}. <Link href="/feedback" className="text-azure-300 hover:text-azure-200">Your feedback</Link>
          </p>
          <Button size="sm" variant="secondary" onClick={() => setState({ s: "idle" })}>Send another</Button>
        </div>
      ) : (
        <form
          className="mt-4 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <div className="flex gap-1 rounded-lg bg-ink-900/60 p-1 text-xs" role="radiogroup" aria-label="Type of feedback">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={kind === k.id}
                onClick={() => setKind(k.id)}
                className={`flex-1 rounded-md px-2 py-1.5 font-semibold ${kind === k.id ? "bg-ink-600 text-fog-50" : "text-fog-400"}`}
              >
                {k.label}
              </button>
            ))}
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Your feedback or suggestion…"
            aria-label="Your feedback"
            className={inputClass}
            data-testid="feedback-message"
          />
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            maxLength={120}
            placeholder="Email (optional)"
            aria-label="Email (optional)"
            className={inputClass}
          />
          {/* Hidden from people; bots fill it in. */}
          <input value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
          {state.s === "error" && <p role="alert" className="text-sm text-danger">{state.text}</p>}
          <Button size="sm" type="submit" className="w-full" disabled={state.s === "sending"} data-testid="feedback-send">
            {state.s === "sending" ? "Sending…" : "Send feedback"}
          </Button>
        </form>
      )}
    </div>
  );
}
