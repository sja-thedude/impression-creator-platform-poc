import { getCloudflareContext } from "@opennextjs/cloudflare";
import { parseRange } from "@/lib/byte-range";

const FILE = "/demo/walkthrough.mp4";

/** Static files here are always sent whole, but Safari only plays video from servers that support ranges. */
export async function GET(request: Request) {
  let assets: { fetch: (url: string) => Promise<Response> } | undefined;
  try { assets = (getCloudflareContext().env as unknown as { ASSETS?: typeof assets }).ASSETS; } catch { /* plain Node */ }
  if (!assets) return Response.redirect(new URL(FILE, request.url), 307);

  const file = await assets.fetch(new URL(FILE, request.url).href);
  if (!file.ok) return new Response(null, { status: 404 });
  const body = await file.arrayBuffer();
  const size = body.byteLength;
  const headers = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex, nofollow" };
  const range = parseRange(request.headers.get("range"), size);
  if (range === "invalid") return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
  if (!range) return new Response(body, { headers: { ...headers, "Content-Length": String(size) } });
  const { start, end } = range;
  return new Response(body.slice(start, end + 1), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
}
