import { describe, expect, it } from "vitest";
import { forecast, MARKET_POOL, PRESETS, rebalance, type Mix } from "@/lib/budget";
import { TIERS } from "@/lib/types";

const total = (m: Mix) => TIERS.reduce((s, t) => s + m[t], 0);

describe("mix sliders", () => {
  it("always add up to 100", () => {
    for (const p of Object.values(PRESETS)) expect(total(p)).toBe(100);
    let mix: Mix = PRESETS.balanced;
    for (const [tier, value] of [["nano", 33], ["macro", 7], ["mid", 100], ["micro", 1], ["nano", 0], ["mid", 0], ["macro", 101]] as const) {
      mix = rebalance(mix, tier, value);
      expect(total(mix)).toBe(100);
      for (const t of TIERS) expect(mix[t]).toBeGreaterThanOrEqual(0);
    }
  });
  it("keeps the other sliders in proportion", () => {
    expect(rebalance({ nano: 0, micro: 50, mid: 50, macro: 0 }, "macro", 40)).toEqual({ nano: 0, micro: 30, mid: 30, macro: 40 });
  });
});

describe("forecast", () => {
  it("never spends more than the budget", () => {
    for (const budget of [5_000, 60_000, 299_000]) for (const mix of Object.values(PRESETS)) for (const posts of [1, 2, 3]) {
      const f = forecast(budget, mix, ["uae"], posts);
      expect(f.spend).toBeLessThanOrEqual(budget + 1e-6);
      expect(f.spend + f.unspent).toBeCloseTo(budget);
    }
  });
  it("reaches more people with more money, but never more than the market", () => {
    const reach = [50_000, 100_000, 300_000].map((b) => forecast(b, PRESETS.headline, ["uae"]).reach);
    expect(reach[1]).toBeGreaterThan(reach[0]);
    expect(reach[2]).toBeGreaterThan(reach[1]);
    expect(forecast(1e9, PRESETS.headline, ["uae"]).reach).toBeLessThanOrEqual(MARKET_POOL.uae);
  });
  it("counts overlap: reach is below views, and grows slower than posts", () => {
    const f = forecast(200_000, PRESETS.balanced, ["uae"]);
    expect(f.reach).toBeLessThan(f.views);
    expect(forecast(400_000, PRESETS.balanced, ["uae"]).reach).toBeLessThan(f.reach * 2.05);
  });
  it("shows the trade-off between community and headline mixes", () => {
    const small = forecast(150_000, PRESETS.community, ["uae", "ksa"]);
    const big = forecast(150_000, PRESETS.headline, ["uae", "ksa"]);
    expect(small.creators).toBeGreaterThan(big.creators);
    expect(big.costPerThousand).toBeLessThan(small.costPerThousand);
    expect(small.engagements / small.views).toBeGreaterThan(big.engagements / big.views);
  });
  it("handles a budget too small for anyone", () => {
    expect(forecast(1_000, PRESETS.headline, [])).toMatchObject({ creators: 0, reach: 0, costPerThousand: 0, unspent: 1_000 });
  });
});
