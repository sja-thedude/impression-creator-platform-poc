import { isLocale } from "@/i18n/define";
import { LIMITS } from "./limits";
import { sanitiseDraft } from "./brief-draft";
import type { AiRequest, BriefContext, ChatTurn } from "./types";

export type Validation = { ok: true; request: AiRequest } | { ok: false; status: 400 | 413; error: string };

const bad = (error: string, status: 400 | 413 = 400): Validation => ({ ok: false, status, error });

/** Strip control characters that have no place in a prompt. */
const tidy = (value: unknown) =>
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim() : "";

/** Brief details arrive from the browser, so they get the same cleaning as model output. */
function briefContext(value: unknown): BriefContext {
  const d = sanitiseDraft(value);
  return { brand: d.brand ?? "", product: d.product ?? "", keyMessage: d.keyMessage ?? "", approvedClaims: d.approvedClaims ?? [], bannedClaims: d.bannedClaims ?? [], hashtag: d.hashtag ?? "" };
}

/** Only the last few turns matter, and each is capped, so a long chat cannot run up the cost. */
function chatHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((x): x is ChatTurn => Boolean(x) && typeof x === "object" && (x.role === "user" || x.role === "assistant") && typeof x.text === "string")
    .slice(-LIMITS.historyItems)
    .map(({ role, text }) => ({ role, text: tidy(text).slice(0, LIMITS.historyItem) }))
    .filter((x) => x.text);
}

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
    case "rewrite": {
      const caption = tidy(body.caption);
      if (caption.length < 3) return bad("too_short");
      if (caption.length > LIMITS.caption) return bad("too_long", 413);
      return { ok: true, request: { task: "rewrite", locale, caption, brief: briefContext(body.brief) } };
    }
    case "assistant": {
      const message = tidy(body.message);
      if (!message) return bad("too_short");
      if (message.length > LIMITS.message) return bad("too_long", 413);
      return {
        ok: true,
        request: { task: "assistant", locale, message, history: chatHistory(body.history), creator: tidy(body.creator).slice(0, 60), due: tidy(body.due).slice(0, 30), brief: briefContext(body.brief) },
      };
    }
    default:
      return bad("unknown_task");
  }
}
