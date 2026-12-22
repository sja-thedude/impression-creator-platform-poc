import { describe, expect, it } from "vitest";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { CREATORS } from "@/lib/data/creators";
import { matchCreators } from "@/lib/matching";
import { layOut, project, radiusFor } from "@/lib/orbit";

describe("constellation layout", () => {
  const stars = layOut(matchCreators(SAMPLE_BRIEFS[0], CREATORS));

  it("places every creator once and puts better matches closer in", () => {
    expect(new Set(stars.map((s) => s.id)).size).toBe(CREATORS.length);
    const sorted = [...stars].sort((a, b) => b.score - a.score);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i].radius).toBeGreaterThanOrEqual(sorted[i - 1].radius);
    expect(radiusFor(100)).toBeCloseTo(0.24);
    expect(radiusFor(0)).toBe(1);
  });

  it("draws nearer stars larger and returns home after a full turn", () => {
    const near = project({ angle: Math.PI / 2, radius: 1, lift: 0 }, 0, 0.5);
    const far = project({ angle: -Math.PI / 2, radius: 1, lift: 0 }, 0, 0.5);
    expect(near.scale).toBeGreaterThan(far.scale);
    const a = project(stars[0], 0.3, 0.6);
    const b = project(stars[0], 0.3 + Math.PI * 2, 0.6);
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
  });
});
