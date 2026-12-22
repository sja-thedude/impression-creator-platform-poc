import { describe, expect, it } from "vitest";
import { axisTicks, buildReport } from "@/lib/report";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { SAMPLE_POSTS } from "@/lib/data/posts";

const brief = SAMPLE_BRIEFS[0];
const report = buildReport(brief, SAMPLE_POSTS);

describe("client report", () => {
  it("adds up: posts to total, and money to the budget", () => {
    expect(report.results.reduce((s, r) => s + r.views, 0)).toBeCloseTo(report.views);
    expect(report.spent + report.committed + report.left).toBe(brief.budget);
    const last = report.timeline.filter((p) => p.delivered !== null).at(-1)!;
    expect(last.date).toBe(report.asOf);
    expect(last.delivered).toBeCloseTo(report.views);
  });
  it("only grows over time and shows nothing after the report date", () => {
    for (let i = 1; i < report.timeline.length; i++) {
      const [a, b] = [report.timeline[i - 1], report.timeline[i]];
      expect(b.planned).toBeGreaterThanOrEqual(a.planned);
      if (b.delivered !== null) expect(b.delivered).toBeGreaterThanOrEqual(a.delivered!);
      else expect(b.date > report.asOf).toBe(true);
    }
  });
  it("counts a post only once it is published", () => {
    const more = buildReport(brief, SAMPLE_POSTS.map((p) => (p.id === "p2" ? { ...p, stage: "published" as const } : p)));
    expect(more.results).toHaveLength(report.results.length + 1);
    expect(more.spent).toBeGreaterThan(report.spent);
  });
  it("copes with an empty campaign", () => {
    expect(buildReport(brief, [])).toMatchObject({ views: 0, costPerThousand: 0, engagementRate: 0, left: brief.budget, results: [] });
  });
  it("picks clean axis steps", () => {
    expect(axisTicks(93_000)).toEqual([0, 25_000, 50_000, 75_000, 100_000]);
    expect(axisTicks(0)).toEqual([0, 1]);
  });
});
