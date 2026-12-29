import { isMissingColumn } from "@/lib/account/dbErrors";
import { isGuestKey } from "@/lib/feedback/rules";
import { adminClient } from "@/lib/online/server";

const KINDS = ["suggestion", "bug", "other"] as const;

/** Saves a message from the feedback box. Anyone can send one; signed-in players are linked to it. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return Response.json({ error: "Feedback isn't switched on yet." }, { status: 503 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return Response.json({ error: "Bad request." }, { status: 400 });
  // Hidden field that people never see: bots fill it in. Pretend it worked.
  if (typeof body.website === "string" && body.website) return new Response(null, { status: 204 });

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (message.length < 3) return Response.json({ error: "Write a little more first." }, { status: 400 });
  if (message.length > 2000) return Response.json({ error: "Please keep it under 2000 characters." }, { status: 400 });
  const kind = KINDS.includes(body.kind as (typeof KINDS)[number]) ? (body.kind as string) : "suggestion";
  const contact = typeof body.contact === "string" ? body.contact.trim().slice(0, 120) || null : null;
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : null;

  let user_id: string | null = null;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (token) {
    const { data } = await sb.auth.getUser(token);
    user_id = data?.user?.id ?? null;
  }

  const row: Record<string, string | null> = { user_id, kind, message, contact, path };
  // Signed-out visitors get their reply through a key kept in their browser.
  const guest_key = !user_id && isGuestKey(body.guestKey) ? body.guestKey : null;
  let { error } = await sb.from("feedback").insert(guest_key ? { ...row, guest_key } : row);
  // Database not upgraded yet (0013_feedback_replies.sql): the message still matters more than the key.
  if (error && guest_key && isMissingColumn(error)) ({ error } = await sb.from("feedback").insert(row));
  if (error) {
    console.error("Couldn't save feedback:", error.message);
    return Response.json({ error: "Couldn't send right now — please try again later." }, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
