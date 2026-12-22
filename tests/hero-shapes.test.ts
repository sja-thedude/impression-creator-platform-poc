import { describe, expect, it } from "vitest";
import { facing, place, SHAPES, yawFor } from "@/lib/hero-shapes";

describe("hero constellations", () => {
  it("only joins points that exist", () => {
    for (const s of SHAPES) for (const id of [...s.lines.flat(), ...s.bright]) expect(s.points[id], `${s.niche} ${id}`).toBeDefined();
  });
  it("brings each shape to the front, however many turns were made", () => {
    SHAPES.forEach((_, i) => {
      expect(facing(yawFor(i))).toBe(i);
      expect(facing(yawFor(i) + 6 * Math.PI)).toBe(i);
      const depths = SHAPES.map((__, j) => place(j, [0, 0, 0], yawFor(i), 0).depth);
      expect(depths.indexOf(Math.max(...depths))).toBe(i);
    });
  });
});
