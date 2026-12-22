import type { Brief, Locale } from "@/lib/types";

export type BriefDraft = Partial<
  Pick<Brief, "objective" | "niches" | "markets" | "ages" | "languages" | "formats" | "tones" | "budget" | "creatorsNeeded" | "hashtag">
> & { campaign?: string; brand?: string; product?: string; keyMessage?: string; approvedClaims?: string[]; bannedClaims?: string[] };

/** The parts of a brief a rewrite needs. */
export type BriefContext = { brand: string; product: string; keyMessage: string; approvedClaims: string[]; bannedClaims: string[]; hashtag: string };

export type ChatTurn = { role: "user" | "assistant"; text: string };

export type AiRequest =
  | { task: "brief"; locale: Locale; idea: string }
  | { task: "rewrite"; locale: Locale; caption: string; brief: BriefContext }
  | { task: "assistant"; locale: Locale; message: string; history: ChatTurn[]; creator: string; due: string; brief: BriefContext };

export type AiResults = { brief: BriefDraft; rewrite: { caption: string }; assistant: { answer: string } };

/** "live" came from Workers AI. "sample" is the built-in fallback, with the reason it was used. */
export type AiReply<T> = { source: "live"; data: T } | { source: "sample"; reason: "busy" | "offline"; data: T };
