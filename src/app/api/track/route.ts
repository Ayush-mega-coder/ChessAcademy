import { adminClient } from "@/lib/online/server";
import { cleanEvent } from "@/lib/stats/track";

/**
 * Records a page view or a "still on the page" ping for the /admin dashboard.
 * Writes with the server-only key; the browser can't touch the table directly.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const sb = adminClient();
  if (!sb) return done;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return done;
  }
  const row = cleanEvent(body);
  if (!row) return done;

  // Link page views to the account when the visitor is signed in.
  let userId: string | null = null;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (token && row.kind === "view") {
    const { data } = await sb.auth.getUser(token);
    userId = data?.user?.id ?? null;
  }
  await sb.from("site_events").insert({ ...row, user_id: userId });
  return done;
}
