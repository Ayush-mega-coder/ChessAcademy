import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient } from "@/lib/online/server";
import { isAdminEmail } from "./admin";

/** The server's database client when the request comes from the site admin; otherwise null. */
export async function requireAdmin(request: Request): Promise<SupabaseClient | null> {
  const sb = adminClient();
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!sb || !token) return null;
  const { data } = await sb.auth.getUser(token);
  return isAdminEmail(data?.user?.email) ? sb : null;
}
