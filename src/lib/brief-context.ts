import type { BriefContext } from "@/lib/ai/types";
import { pick } from "@/lib/text";
import type { Brief, Locale } from "@/lib/types";

/** Flattens a brief into the few plain strings an AI task needs. */
export const briefContext = (b: Brief, locale: Locale): BriefContext => ({
  brand: pick(b.brand, locale),
  product: pick(b.product, locale),
  keyMessage: pick(b.keyMessage, locale),
  approvedClaims: b.approvedClaims.map((c) => pick(c, locale)),
  bannedClaims: b.bannedClaims.map((c) => pick(c, locale)),
  hashtag: b.hashtag,
});
