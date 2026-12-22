import type { AiReply, AiRequest } from "./types";
import { TASKS, type ChatMessage } from "./tasks";

export const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const TIMEOUT_MS = 20_000;

type Limiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> };
export type AiEnv = {
  AI?: { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };
  AI_VISITOR_LIMIT?: Limiter;
  AI_SHARED_LIMIT?: Limiter;
  AI_MODE?: string;
  AI_MODEL?: string;
};

/** Models on Workers AI answer in one of two shapes. */
export function readReply(result: unknown): string {
  if (!result || typeof result !== "object") return "";
  const r = result as { response?: unknown; choices?: { message?: { content?: unknown } }[] };
  const text = r.response ?? r.choices?.[0]?.message?.content;
  return typeof text === "string" ? text.trim() : text && typeof text === "object" ? JSON.stringify(text) : "";
}

const timeout = (ms: number) => new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));

type AnyTask = {
  maxTokens: number;
  messages: (r: AiRequest) => ChatMessage[];
  parse: (text: string, r: AiRequest) => unknown;
  sample: (r: AiRequest) => unknown;
};

/** Always answers. Limits, outages and unusable replies all end in the labelled sample. */
export async function runTask(request: AiRequest, env: AiEnv, visitor: string): Promise<{ status: 200 | 429; reply: AiReply<unknown> }> {
  const task = TASKS[request.task] as unknown as AnyTask;
  const sample = (reason: "busy" | "offline") => ({ source: "sample" as const, reason, data: task.sample(request) });

  if (!env.AI || env.AI_MODE === "off") return { status: 200, reply: sample("offline") };
  // Fail closed: without a limiter the model is never called.
  if (!env.AI_VISITOR_LIMIT || !env.AI_SHARED_LIMIT) return { status: 200, reply: sample("offline") };
  try {
    const own = await env.AI_VISITOR_LIMIT.limit({ key: visitor });
    if (!own.success) return { status: 429, reply: sample("busy") };
    const shared = await env.AI_SHARED_LIMIT.limit({ key: "all" });
    if (!shared.success) return { status: 429, reply: sample("busy") };

    const result = await Promise.race([
      env.AI.run(env.AI_MODEL || DEFAULT_MODEL, {
        messages: task.messages(request),
        max_tokens: task.maxTokens,
        temperature: 0.4,
        chat_template_kwargs: { enable_thinking: false },
      }),
      timeout(TIMEOUT_MS),
    ]);
    const data = task.parse(readReply(result), request);
    return { status: 200, reply: data === null ? sample("offline") : { source: "live", data } };
  } catch (error) {
    console.error("ai task failed", request.task, error instanceof Error ? error.message : "unknown");
    return { status: 200, reply: sample("offline") };
  }
}
