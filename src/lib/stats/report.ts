import { supabase } from "@/lib/account/supabase";

export interface ReportView {
  runId: string;
  site: "chesscom" | "lichess";
  username: string;
  requested: 10 | 20;
  analysed: number;
  finished: boolean;
}

/** Validates what the browser sends to /api/report; null when it isn't a report. */
export function cleanReport(raw: unknown): ReportView | null {
  if (!raw || typeof raw !== "object") return null;
  const { runId, site, username, requested, analysed, finished } = raw as Record<string, unknown>;
  if (typeof runId !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(runId)) return null;
  if (site !== "chesscom" && site !== "lichess") return null;
  if (typeof username !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(username)) return null;
  if (requested !== 10 && requested !== 20) return null;
  if (typeof analysed !== "number" || !Number.isInteger(analysed) || analysed < 1 || analysed > requested) return null;
  return { runId, site, username, requested, analysed, finished: finished === true };
}

async function send(view: ReportView): Promise<void> {
  try {
    const token = (await supabase()?.auth.getSession())?.data.session?.access_token;
    if (!token) return;
    await fetch("/api/report", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify(view),
      keepalive: true,
    });
  } catch {
    // Only a statistic: the report itself is unaffected.
  }
}

/**
 * Tells /admin how far one report has got. Sends one update at a time, skipping to the newest,
 * so an older update can never overwrite a newer one.
 */
export function reportRecorder(run: Omit<ReportView, "analysed" | "finished">, post: (v: ReportView) => Promise<void> = send) {
  let next: ReportView | null = null;
  let sending = false;
  return async (analysed: number, finished: boolean) => {
    next = { ...run, analysed, finished };
    if (sending) return;
    sending = true;
    while (next) {
      const view: ReportView = next;
      next = null;
      await post(view);
    }
    sending = false;
  };
}
