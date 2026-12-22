import type { Brief, Text } from "@/lib/types";

const filled = (t: Text) => (typeof t === "string" ? t.trim() !== "" : t.en.trim() !== "");

export const BRIEF_PARTS = ["campaign", "product", "message", "audience", "people", "style", "claims", "plan"] as const;
export type BriefPart = (typeof BRIEF_PARTS)[number];

/** Which parts of a brief are ready. Drives the constellation on the brief sheet and the form errors. */
export function briefProgress(b: Brief): Record<BriefPart, boolean> {
  return {
    campaign: filled(b.campaign) && filled(b.brand),
    product: filled(b.product),
    message: filled(b.keyMessage),
    audience: b.markets.length > 0 && b.ages.length > 0,
    people: b.niches.length > 0 && b.languages.length > 0,
    style: b.formats.length > 0 && b.tones.length > 0,
    claims: b.approvedClaims.length > 0 && b.bannedClaims.length > 0,
    plan: b.hashtag.trim().length > 1 && b.endDate > b.startDate,
  };
}

export const briefReady = (b: Brief) => Object.values(briefProgress(b)).every(Boolean);
