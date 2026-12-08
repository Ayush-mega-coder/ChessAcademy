import { adminClient } from "@/lib/online/server";
import { cleanEvent, deviceOf, referrerHost } from "@/lib/stats/track";

/**
 * Records a page view or a "still on the page" ping for the /admin dashboard.
 * Writes with the server-only key; the browser can't touch the table directly.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const sb = adminClient();
  if (!sb) return done;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const row = cleanEvent(body);
  if (!row || !body) return done;
  row.device = deviceOf(request.headers.get("user-agent") ?? "", typeof body.w === "number" ? body.w : 1024);
  if (row.kind === "view" && typeof body.r === "string") {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
    row.referrer = referrerHost(body.r, host.split(":")[0]);
  }

  const { error } = await sb.from("site_events").insert(row);
  if (error) {
    console.error("Couldn't save a visit:", error.code, error.message);
    return new Response(null, { status: 500 });
  }
  return done;
}
