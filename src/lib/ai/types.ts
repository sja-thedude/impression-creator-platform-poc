import type { Brief, Locale } from "@/lib/types";

export type BriefDraft = Partial<
  Pick<Brief, "objective" | "niches" | "markets" | "ages" | "languages" | "formats" | "tones" | "budget" | "creatorsNeeded" | "hashtag">
> & { campaign?: string; brand?: string; product?: string; keyMessage?: string; approvedClaims?: string[]; bannedClaims?: string[] };

export type AiRequest = { task: "brief"; locale: Locale; idea: string };

export type AiResults = { brief: BriefDraft };

/** "live" came from Workers AI. "sample" is the built-in fallback, with the reason it was used. */
export type AiReply<T> = { source: "live"; data: T } | { source: "sample"; reason: "busy" | "offline"; data: T };
