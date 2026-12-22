import type { Match } from "@/lib/matching";
import { NICHES, type Niche } from "@/lib/types";

export type Star = { id: string; angle: number; radius: number; lift: number; niche: Niche; score: number };
export type Projected = { x: number; y: number; scale: number; depth: number };

export type Sector = { niche: Niche; start: number; width: number };

/** Topics with more creators get a wider patch of sky, so portraits do not pile up. */
export function sectorsFor(matches: Match[]): Sector[] {
  const counts = NICHES.map((n) => matches.filter((m) => m.creator.niche === n).length + 1);
  const total = counts.reduce((a, b) => a + b, 0);
  let start = 0;
  return NICHES.map((niche, i) => {
    const width = (counts[i] / total) * Math.PI * 2;
    const sector = { niche, start, width };
    start += width;
    return sector;
  });
}

/**
 * Lays matches out on a disc around the brief. Distance is the score (closer is better) and
 * direction is the topic, so each topic keeps its own patch of sky.
 */
export function layOut(matches: Match[]): Star[] {
  return sectorsFor(matches).flatMap(({ niche, start, width }, sector) => {
    const group = matches.filter((m) => m.creator.niche === niche);
    return group.map((m, i) => ({
      id: m.creator.id,
      niche,
      score: m.score,
      angle: start + ((i + 1) / (group.length + 1)) * width,
      radius: radiusFor(m.score),
      lift: (((sector * 7 + i * 5) % 5) - 2) * 0.05,
    }));
  });
}

/** 100 sits close to the brief, 35 and below sits on the rim. */
export const radiusFor = (score: number) => 0.24 + 0.76 * Math.min(1, Math.max(0, (100 - score) / 65));

/** Turn the disc by yaw, tip it by tilt, then apply perspective. Units: disc radius = 1. */
export function project(star: Pick<Star, "angle" | "radius" | "lift">, yaw: number, tilt: number): Projected {
  const a = star.angle + yaw;
  const x = Math.cos(a) * star.radius;
  const z = Math.sin(a) * star.radius;
  const y = z * Math.sin(tilt) - star.lift * Math.cos(tilt);
  const depth = z * Math.cos(tilt) + star.lift * Math.sin(tilt);
  const scale = 2.6 / (2.6 - depth);
  return { x: x * scale, y: y * scale, scale, depth };
}
