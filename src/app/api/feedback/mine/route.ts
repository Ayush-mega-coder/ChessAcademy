import type { SupabaseClient } from "@supabase/supabase-js";
import { isGuestKey, type MyFeedback } from "@/lib/feedback/rules";
import { adminClient } from "@/lib/online/server";

type Owner = ["user_id" | "guest_key", string];

/** Who is asking: their account, the key this browser kept from messages sent while signed out, or both. */
async function ownersOf(sb: SupabaseClient, request: Request): Promise<Owner[]> {
  const owners: Owner[] = [];
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (token) {
    const { data } = await sb.auth.getUser(token);
    if (data?.user) owners.push(["user_id", data.user.id]);
  }
  const key = request.headers.get("x-feedback-key");
  if (isGuestKey(key)) owners.push(["guest_key", key]);
  return owners;
}

/** The visitor's own messages with their replies, newest first. */
export async function GET(request: Request) {
  const sb = adminClient();
  if (!sb) return Response.json({ items: [] });
  const items = new Map<number, MyFeedback>();
  for (const [column, value] of await ownersOf(sb, request)) {
    const { data, error } = await sb
      .from("feedback")
      .select("id, created_at, kind, message, reply, done, answered_at, seen_at")
      .eq(column, value)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("Couldn't read someone's feedback:", error.message);
      return Response.json({ error: "Couldn't load your messages right now." }, { status: 500 });
    }
    for (const f of data as MyFeedback[]) items.set(f.id, f);
  }
  const list = [...items.values()].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return Response.json({ items: list }, { headers: { "cache-control": "no-store" } });
}

/** Marks the visitor's replies as seen, up to the newest one they were shown. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return new Response(null, { status: 204 });
  const body = (await request.json().catch(() => null)) as { upTo?: unknown } | null;
  const upTo = typeof body?.upTo === "string" ? Date.parse(body.upTo) : NaN;
  if (Number.isNaN(upTo)) return Response.json({ error: "Bad request." }, { status: 400 });
  for (const [column, value] of await ownersOf(sb, request)) {
    // Rounded up a millisecond: the database keeps finer times than JavaScript.
    const limit = new Date(upTo + 1).toISOString();
    const { error } = await sb.from("feedback").update({ seen_at: new Date().toISOString() }).eq(column, value).is("seen_at", null).lte("answered_at", limit);
    if (error) return Response.json({ error: "Couldn't save that." }, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
