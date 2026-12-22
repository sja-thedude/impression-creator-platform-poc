import { describe, expect, it } from "vitest";
import { briefProgress, briefReady } from "@/lib/brief-progress";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";

const ready = SAMPLE_BRIEFS[0];

describe("brief progress", () => {
  it("counts every sample brief as ready", () => {
    for (const b of SAMPLE_BRIEFS) expect(briefReady(b), b.id).toBe(true);
  });
  it("flags only the part that is missing", () => {
    const p = briefProgress({ ...ready, markets: [] });
    expect(p.audience).toBe(false);
    expect(Object.values(p).filter((v) => !v)).toHaveLength(1);
  });
  it("rejects blank text and dates that run backwards", () => {
    expect(briefProgress({ ...ready, brand: "  " }).campaign).toBe(false);
    expect(briefProgress({ ...ready, endDate: ready.startDate }).plan).toBe(false);
  });
});
