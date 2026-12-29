import { cleanAnswer } from "@/lib/feedback/rules";
import { requireAdmin } from "@/lib/stats/requireAdmin";

/** Saves the admin's answer to a message. Anyone else gets a plain 404. */
export async function POST(request: Request) {
  const sb = await requireAdmin(request);
  if (!sb) return new Response("Not found", { status: 404 });
  const answer = cleanAnswer(await request.json().catch(() => null));
  if (typeof answer === "string") return Response.json({ error: answer }, { status: 400 });

  const { id, reply, done } = answer;
  // A new answer counts as unread again; removing both the reply and "done" takes the answer back.
  const row = { reply, done, answered_at: reply || done ? new Date().toISOString() : null, seen_at: null };
  const { data, error } = await sb.from("feedback").update(row).eq("id", id).select("id");
  if (error) {
    console.error("Couldn't save the reply:", error.message);
    return Response.json({ error: "Couldn't save the reply. Have you run supabase/migrations/0013_feedback_replies.sql?" }, { status: 500 });
  }
  if (!data?.length) return Response.json({ error: "That message no longer exists." }, { status: 404 });
  return Response.json(row, { headers: { "cache-control": "no-store" } });
}
