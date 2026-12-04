import { NextResponse, type NextRequest } from "next/server";
import { OPENINGS } from "@/data/openings";

const SLUGS = new Set(OPENINGS.map((o) => o.slug));

/**
 * With Cache Components, a page that calls notFound() after streaming starts keeps a 200 status.
 * Reject unknown course slugs before rendering so they return a real 404.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !SLUGS.has(slug)) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/openings/:slug",
};
