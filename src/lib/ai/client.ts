import type { AiReply, AiRequest, AiResults } from "./types";

export class AiError extends Error {
  constructor(readonly code: string) { super(code); }
}

/** A 429 still carries a sample answer, so only a missing answer counts as an error. */
export async function askAi<K extends AiRequest["task"]>(request: Extract<AiRequest, { task: K }>): Promise<AiReply<AiResults[K]>> {
  let response: Response;
  try {
    response = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) });
  } catch {
    throw new AiError("network");
  }
  const body = (await response.json().catch(() => null)) as (AiReply<AiResults[K]> & { error?: string }) | null;
  if (!body || !("source" in body)) throw new AiError(body && "error" in body ? String((body as { error?: string }).error) : "network");
  return body;
}
