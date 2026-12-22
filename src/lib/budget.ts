import { TIERS, type Market, type Tier } from "@/lib/types";

/* Sample planning figures. They are invented, but keep the usual pattern: small creators
   engage more per follower, large creators cost less per person reached. */
export const TIER_FACTS: Record<Tier, { fee: number; followers: number; reachRate: number; engagement: number }> = {
  nano: { fee: 1_800, followers: 15_000, reachRate: 0.42, engagement: 0.088 },
  micro: { fee: 5_000, followers: 55_000, reachRate: 0.34, engagement: 0.066 },
  mid: { fee: 10_500, followers: 180_000, reachRate: 0.26, engagement: 0.047 },
  macro: { fee: 24_000, followers: 580_000, reachRate: 0.2, engagement: 0.032 },
};

/** Sample size of the audience that could see a campaign in each market. */
export const MARKET_POOL: Record<Market, number> = {
  uae: 3_200_000, ksa: 9_800_000, lebanon: 1_600_000, egypt: 18_000_000, kuwait: 1_300_000, india: 42_000_000,
};

export type Mix = Record<Tier, number>;
export type TierResult = { tier: Tier; share: number; allowance: number; creators: number; spend: number; views: number };
export type Forecast = {
  tiers: TierResult[];
  creators: number;
  spend: number;
  unspent: number;
  views: number;
  /** Different people reached, after removing overlap between audiences. */
  reach: number;
  low: number;
  high: number;
  engagements: number;
  /** Cost in AED for every 1,000 people reached. */
  costPerThousand: number;
};

export const PRESETS: Record<"balanced" | "community" | "headline", Mix> = {
  balanced: { nano: 15, micro: 40, mid: 45, macro: 0 },
  community: { nano: 45, micro: 55, mid: 0, macro: 0 },
  headline: { nano: 5, micro: 15, mid: 30, macro: 50 },
};

/** Moves one slider and scales the others so the mix always adds up to 100. */
export function rebalance(mix: Mix, tier: Tier, value: number): Mix {
  const next = Math.round(Math.min(100, Math.max(0, value)));
  const others = TIERS.filter((t) => t !== tier);
  const rest = 100 - next;
  const sum = others.reduce((s, t) => s + mix[t], 0);
  const exact = others.map((t) => (sum === 0 ? rest / others.length : (mix[t] / sum) * rest));
  const whole = exact.map(Math.floor);
  // Hand the leftover points to the largest remainders, so rounding never loses any.
  const order = exact.map((e, i) => [e - whole[i], i] as const).sort((a, b) => b[0] - a[0]);
  for (let i = 0, left = rest - whole.reduce((a, b) => a + b, 0); i < left; i++) whole[order[i][1]]++;
  const result = { ...mix, [tier]: next };
  others.forEach((t, i) => { result[t] = whole[i]; });
  return result;
}

export function forecast(budget: number, mix: Mix, markets: Market[], postsEach = 1): Forecast {
  const total = TIERS.reduce((s, t) => s + mix[t], 0) || 1;
  const tiers = TIERS.map((tier): TierResult => {
    const facts = TIER_FACTS[tier];
    const allowance = (budget * mix[tier]) / total;
    // Extra posts by the same creator cost less than the first.
    const price = facts.fee * (1 + (postsEach - 1) * 0.7);
    const creators = Math.floor(allowance / price + 1e-9);
    return { tier, share: mix[tier] / total, allowance, creators, spend: creators * price, views: creators * postsEach * facts.followers * facts.reachRate };
  });
  const sum = (key: "creators" | "spend" | "views") => tiers.reduce((s, t) => s + t[key], 0);
  const views = sum("views");
  const spend = sum("spend");
  const pool = (markets.length ? markets : (["uae"] as Market[])).reduce((s, m) => s + MARKET_POOL[m], 0);
  // Repeat posts mostly reach the same followers, and separate audiences overlap more as the campaign grows.
  const firstViews = views / (1 + (postsEach - 1) * 0.65);
  const reach = pool * (1 - Math.exp(-firstViews / pool));
  const engagements = tiers.reduce((s, t) => s + t.views * TIER_FACTS[t.tier].engagement, 0);
  return {
    tiers, creators: sum("creators"), spend, unspent: Math.max(0, budget - spend), views, reach,
    low: reach * 0.75, high: reach * 1.25, engagements,
    costPerThousand: reach > 0 ? (spend / reach) * 1000 : 0,
  };
}
