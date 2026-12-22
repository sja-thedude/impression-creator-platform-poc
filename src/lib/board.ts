import { checkContent, type CheckResult } from "@/lib/content-check";
import { pick } from "@/lib/text";
import type { Brief, Format, Text } from "@/lib/types";

export const STAGES = ["brief", "shortlist", "production", "review", "approved", "published"] as const;
export type Stage = (typeof STAGES)[number];

export type ClientDecision = "waiting" | "approved" | "changes";

export type Post = {
  id: string;
  briefId: string;
  creatorId: string;
  format: Format;
  stage: Stage;
  due: string;
  caption: Text;
  client: ClientDecision;
  /** What the client asked for when requesting changes. */
  note?: Text;
};

export type MoveBlock = "needs_caption" | "check_failed" | "needs_client";

export function checkPost(post: Post, brief: Brief): CheckResult | null {
  const captions = typeof post.caption === "string" ? [post.caption] : [post.caption.en, post.caption.ar];
  if (!captions.some((c) => c.trim())) return null;
  // Bilingual posts are only as safe as their weaker version.
  const rank = { stop: 0, fix: 1, clear: 2 };
  return captions.filter((c) => c.trim()).map((c) => checkContent(c, brief)).sort((a, b) => rank[a.verdict] - rank[b.verdict])[0];
}

/** The rules that keep unsafe or unapproved work from going out. Moving backwards is always allowed. */
export function blockFor(post: Post, to: Stage, brief: Brief): MoveBlock | null {
  const target = STAGES.indexOf(to);
  if (target <= STAGES.indexOf(post.stage)) return null;
  if (target >= STAGES.indexOf("review") && !pick(post.caption, "en").trim()) return "needs_caption";
  if (target >= STAGES.indexOf("approved")) {
    if (checkPost(post, brief)?.verdict === "stop") return "check_failed";
    if (post.client !== "approved") return "needs_client";
  }
  return null;
}

/** Moving work back to production clears an earlier approval, because the content will change. */
export function moved(post: Post, to: Stage): Post {
  const back = STAGES.indexOf(to) < STAGES.indexOf("approved") && post.client === "approved";
  return { ...post, stage: to, client: back ? "waiting" : post.client };
}
