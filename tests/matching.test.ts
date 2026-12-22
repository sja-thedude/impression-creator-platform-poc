import { describe, expect, it } from "vitest";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { creatorById, CREATORS } from "@/lib/data/creators";
import { FACTORS, highlights, matchCreators, scoreCreator, WEIGHTS } from "@/lib/matching";
import type { Creator } from "@/lib/types";

const brief = SAMPLE_BRIEFS[0]; // food, UAE and KSA, Arabic and English, warm and honest
const layan = creatorById("layan")!;
const points = (c: Creator, factor: (typeof FACTORS)[number], b = brief) => scoreCreator(b, c).reasons.find((r) => r.factor === factor)!;

describe("creator matching", () => {
  it("uses weights that add up to 100", () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("keeps every score between 0 and 100 and equal to its reasons", () => {
    for (const b of SAMPLE_BRIEFS) for (const m of matchCreators(b, CREATORS)) {
      expect(m.score).toBeGreaterThanOrEqual(0);
      expect(m.score).toBeLessThanOrEqual(100);
      expect(m.score).toBe(Math.round(m.reasons.reduce((s, r) => s + r.points, 0)));
    }
  });

  it("puts a creator who fits the brief first, and someone unrelated near the end", () => {
    const ranked = matchCreators(brief, CREATORS).map((m) => m.creator.id);
    expect(ranked[0]).toBe("layan");
    expect(ranked.indexOf("ishita")).toBeGreaterThan(CREATORS.length / 2);
  });

  it("ranks topic experts first for each sample brief", () => {
    for (const b of SAMPLE_BRIEFS) expect(b.niches).toContain(matchCreators(b, CREATORS)[0].creator.niche);
  });

  it("gives partial credit for a secondary topic", () => {
    const main = points(layan, "topic").fit;
    const side = points({ ...layan, niche: "tech", also: ["food"] }, "topic").fit;
    const none = points({ ...layan, niche: "tech", also: [] }, "topic").fit;
    expect(main).toBe(1);
    expect(side).toBeGreaterThan(none);
    expect(side).toBeLessThan(main);
  });

  it("lowers the score when the audience is somewhere else", () => {
    expect(scoreCreator(brief, { ...layan, markets: { india: 0.9 } }).score).toBeLessThan(scoreCreator(brief, layan).score - 15);
  });

  it("penalises fees above a fair share of the budget, down to zero at double", () => {
    const share = brief.budget / brief.creatorsNeeded;
    expect(points({ ...layan, rate: share }, "cost").fit).toBe(1);
    expect(points({ ...layan, rate: share * 1.5 }, "cost").fit).toBeCloseTo(0.5);
    expect(points({ ...layan, rate: share * 3 }, "cost").fit).toBe(0);
  });

  it("gives no language points without a shared language", () => {
    expect(points({ ...layan, languages: ["hi"] }, "language").fit).toBe(0);
  });

  it("does not punish creators for parts of the brief left blank", () => {
    const open = { ...brief, niches: [], markets: [], ages: [], languages: [], formats: [], tones: [] };
    for (const f of ["topic", "market", "age", "language", "format", "tone"] as const) expect(points(layan, f, open).fit).toBe(1);
  });

  it("is stable and leaves its input alone", () => {
    const order = CREATORS.map((c) => c.id);
    expect(matchCreators(brief, CREATORS)).toEqual(matchCreators(brief, [...CREATORS].reverse()));
    expect(CREATORS.map((c) => c.id)).toEqual(order);
  });

  it("separates strengths from concerns", () => {
    const { good, weak } = highlights(scoreCreator(brief, { ...layan, rate: 90_000 }));
    expect(good.length).toBeGreaterThan(0);
    expect(weak.map((r) => r.factor)).toContain("cost");
    expect(good.map((r) => r.factor)).not.toContain("cost");
  });
});
