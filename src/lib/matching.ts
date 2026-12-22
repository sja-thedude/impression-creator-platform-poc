import type { Brief, Creator } from "@/lib/types";

/** Points available for each part of the score. They add up to 100. */
export const WEIGHTS = { topic: 26, market: 22, age: 10, language: 12, format: 10, tone: 6, cost: 8, trust: 6 } as const;
export type Factor = keyof typeof WEIGHTS;
export const FACTORS = Object.keys(WEIGHTS) as Factor[];

export type MatchReason = {
  factor: Factor;
  /** 0 to 1: how fully the creator meets this part of the brief. */
  fit: number;
  points: number;
  /** Numbers the interface needs to explain the reason in words. */
  value: number;
};

export type Match = { creator: Creator; score: number; reasons: MatchReason[] };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const overlap = <T,>(wanted: T[], has: T[]) => (wanted.length === 0 ? 1 : wanted.filter((w) => has.includes(w)).length / wanted.length);

function fits(brief: Brief, c: Creator): Record<Factor, { fit: number; value: number }> {
  const marketShare = brief.markets.reduce((sum, m) => sum + (c.markets[m] ?? 0), 0);
  const ageShare = brief.ages.reduce((sum, a) => sum + c.ages[a], 0);
  const fairShare = brief.budget / Math.max(1, brief.creatorsNeeded);
  const costRatio = c.rate / Math.max(1, fairShare);
  const topic = brief.niches.length === 0 || brief.niches.includes(c.niche) ? 1 : c.also.some((n) => brief.niches.includes(n)) ? 0.55 : 0;

  return {
    topic: { fit: topic, value: topic },
    // Nine in ten of the audience in the chosen markets earns full points.
    market: { fit: brief.markets.length === 0 ? 1 : clamp(marketShare / 0.9), value: marketShare },
    age: { fit: brief.ages.length === 0 ? 1 : clamp(ageShare / 0.9), value: ageShare },
    // One shared language is enough to work together, so it earns most of the points.
    language: { fit: overlapLanguage(brief, c), value: brief.languages.filter((l) => c.languages.includes(l)).length },
    format: { fit: overlap(brief.formats, c.formats), value: brief.formats.filter((f) => c.formats.includes(f)).length },
    tone: { fit: overlap(brief.tones, c.tones), value: brief.tones.filter((t) => c.tones.includes(t)).length },
    // Within a fair share of the budget is a full fit. It reaches zero at twice that share.
    cost: { fit: clamp(2 - costRatio), value: costRatio },
    trust: { fit: clamp((c.disclosureRate - 0.7) / 0.3), value: c.disclosureRate },
  };
}

function overlapLanguage(brief: Brief, c: Creator) {
  if (brief.languages.length === 0) return 1;
  const shared = overlap(brief.languages, c.languages);
  return shared === 0 ? 0 : 0.6 + 0.4 * shared;
}

export function scoreCreator(brief: Brief, creator: Creator): Match {
  const result = fits(brief, creator);
  const reasons = FACTORS.map((factor) => ({ factor, ...result[factor], points: result[factor].fit * WEIGHTS[factor] }));
  return { creator, score: Math.round(reasons.reduce((sum, r) => sum + r.points, 0)), reasons };
}

export function matchCreators(brief: Brief, creators: Creator[]): Match[] {
  return creators
    .map((c) => scoreCreator(brief, c))
    .sort((a, b) => b.score - a.score || b.creator.engagement - a.creator.engagement || a.creator.id.localeCompare(b.creator.id));
}

/** The strongest points in favour, then the points that cost the most. */
export function highlights(match: Match) {
  const good = match.reasons.filter((r) => r.fit >= 0.75).sort((a, b) => b.points - a.points);
  const weak = match.reasons.filter((r) => r.fit < 0.6).sort((a, b) => WEIGHTS[b.factor] * (1 - b.fit) - WEIGHTS[a.factor] * (1 - a.fit));
  return { good: good.slice(0, 3), weak: weak.slice(0, 2) };
}
