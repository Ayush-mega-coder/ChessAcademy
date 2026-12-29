import type { SupabaseClient } from "@supabase/supabase-js";
import { isMissingColumn } from "@/lib/account/dbErrors";
import { isGuestKey } from "@/lib/feedback/rules";
import { adminClient } from "@/lib/online/server";

const KINDS = ["suggestion", "bug", "other"] as const;

const PER_PERSON = 5; // messages in 10 minutes
const ALL_GUESTS = 30; // messages in an hour from everyone who isn't signed in

/** Stops floods. The guest key comes from the browser and can be faked, so guests also share one limit. */
async function tooMany(sb: SupabaseClient, user_id: string | null, guest_key: string | null) {
  const since = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  const own = user_id
    ? sb.from("feedback").select("id").eq("user_id", user_id).gte("created_at", since(10)).limit(PER_PERSON)
    : guest_key
      ? sb.from("feedback").select("id").eq("guest_key", guest_key).gte("created_at", since(10)).limit(PER_PERSON)
      : null;
  const guests = user_id ? null : sb.from("feedback").select("id").is("user_id", null).gte("created_at", since(60)).limit(ALL_GUESTS);
  const [a, b] = await Promise.all([own, guests]);
  // A failed check never blocks a message.
  return (a?.data?.length ?? 0) >= PER_PERSON || (b?.data?.length ?? 0) >= ALL_GUESTS;
}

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
  const guest_key = !user_id && isGuestKey(body.guestKey) ? (body.guestKey as string) : null;
  if (await tooMany(sb, user_id, guest_key)) {
    return Response.json({ error: "That's a lot of messages at once. Please try again in a while." }, { status: 429 });
  }
  let { error } = await sb.from("feedback").insert(guest_key ? { ...row, guest_key } : row);
  // Database not upgraded yet (0013_feedback_replies.sql): the message still matters more than the key.
  if (error && guest_key && isMissingColumn(error)) ({ error } = await sb.from("feedback").insert(row));
  if (error) {
    console.error("Couldn't save feedback:", error.message);
    return Response.json({ error: "Couldn't send right now — please try again later." }, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
