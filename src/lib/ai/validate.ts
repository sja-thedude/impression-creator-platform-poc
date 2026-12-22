import { isLocale } from "@/i18n/define";
import { LIMITS } from "./limits";
import type { AiRequest } from "./types";

export type Validation = { ok: true; request: AiRequest } | { ok: false; status: 400 | 413; error: string };

const bad = (error: string, status: 400 | 413 = 400): Validation => ({ ok: false, status, error });

/** Strip control characters that have no place in a prompt. */
const tidy = (value: unknown) =>
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim() : "";

export function validateRequest(raw: string): Validation {
  if (raw.length > LIMITS.body) return bad("too_long", 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return bad("invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return bad("invalid");
  }
  const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "en";

  switch (body.task) {
    case "brief": {
      const idea = tidy(body.idea);
      if (idea.length < 10) return bad("too_short");
      if (idea.length > LIMITS.idea) return bad("too_long", 413);
      return { ok: true, request: { task: "brief", locale, idea } };
    }
    default:
      return bad("unknown_task");
  }
}
