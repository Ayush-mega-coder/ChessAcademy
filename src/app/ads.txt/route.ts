import { adsTxtLine } from "@/lib/ads";

/** /ads.txt — tells ad buyers which AdSense account may sell ads on this site. */
export function GET() {
  const line = adsTxtLine();
  if (!line) return new Response("Not found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(`${line}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
