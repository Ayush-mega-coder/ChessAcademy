import { adminClient } from "@/lib/online/server";

const ID_RE = /^[A-Za-z0-9-]{8,64}$/;

/** Links this browser's anonymous visitor id to the signed-in player, so /admin can see their return visits. */
export async function POST(request: Request) {
  const sb = adminClient();
  if (!sb) return new Response(null, { status: 204 });
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return new Response(null, { status: 401 });
  const { data } = await sb.auth.getUser(token);
  if (!data?.user) return new Response(null, { status: 401 });

  const body = (await request.json().catch(() => null)) as { v?: unknown } | null;
  const v = typeof body?.v === "string" ? body.v : "";
  if (!ID_RE.test(v)) return new Response(null, { status: 400 });

  const { error } = await sb
    .from("visitor_links")
    .upsert({ visitor_id: v, user_id: data.user.id, last_seen: new Date().toISOString() }, { onConflict: "visitor_id,user_id" });
  if (error) {
    console.error("Couldn't link a visitor:", error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
