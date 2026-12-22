import { getCloudflareContext } from "@opennextjs/cloudflare";
import { runTask, type AiEnv } from "@/lib/ai/run";
import { validateRequest } from "@/lib/ai/validate";
import { LIMITS } from "@/lib/ai/limits";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const refuse = (error: string, status: number) => Response.json({ error }, { status, headers });

export async function POST(request: Request) {
  // Only this site's own pages may spend the AI allowance.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("forbidden", 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return refuse("invalid", 415);
  if (Number(request.headers.get("content-length") ?? 0) > LIMITS.body * 4) return refuse("too_long", 413);

  const check = validateRequest(await request.text());
  if (!check.ok) return refuse(check.error, check.status);

  let env: AiEnv = {};
  try { env = getCloudflareContext().env as unknown as AiEnv; } catch { /* plain Node build: samples only */ }

  const visitor = request.headers.get("cf-connecting-ip") ?? "local";
  const { status, reply } = await runTask(check.request, env, visitor);
  return Response.json(reply, { status, headers: status === 429 ? { ...headers, "Retry-After": "60" } : headers });
}
