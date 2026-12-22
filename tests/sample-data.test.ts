import { describe, expect, it } from "vitest";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { CREATORS } from "@/lib/data/creators";
import { tierOf } from "@/lib/tier";

describe("sample data", () => {
  it("has unique creator ids and handles that are marked as samples", () => {
    expect(new Set(CREATORS.map((c) => c.id)).size).toBe(CREATORS.length);
    for (const c of CREATORS) expect(c.handle).toMatch(/\.sample$/);
  });

  it("keeps audience shares realistic", () => {
    for (const c of CREATORS) {
      const age = Object.values(c.ages).reduce((a, b) => a + b, 0);
      const market = Object.values(c.markets).reduce((a, b) => a + b, 0);
      expect(age, c.id).toBeCloseTo(1, 5);
      expect(market, c.id).toBeLessThanOrEqual(1);
    }
  });

  it("covers every creator tier", () => {
    expect(new Set(CREATORS.map((c) => tierOf(c.followers)))).toEqual(new Set(["nano", "micro", "mid", "macro"]));
  });

  it("has campaign dates in order", () => {
    for (const b of SAMPLE_BRIEFS) expect(b.endDate > b.startDate).toBe(true);
  });
});
