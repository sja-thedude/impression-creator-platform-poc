"use client";

import { memo } from "react";
import type { Forecast } from "@/lib/budget";
import { TIERS, type Tier } from "@/lib/types";

export const TIER_COLOUR: Record<Tier, string> = { nano: "var(--c1)", micro: "var(--c2)", mid: "var(--c3)", macro: "var(--c4)" };
const MAX = 420;

/** Stars spiral out from the centre, so more reach means a wider sky. */
const SPOTS = Array.from({ length: MAX }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / MAX);
  const a = i * 2.399963;
  // Rounded so the server and every browser agree on the exact position.
  const at = (n: number) => Math.round(n * 10) / 10;
  return { x: at(300 + Math.cos(a) * r * 290), y: at(120 + Math.sin(a) * r * 112), r: 2.2 + ((i * 13) % 7) / 4 };
});

export const peoplePerStar = (reach: number) => [500, 1_000, 2_000, 5_000, 10_000, 20_000, 50_000].find((n) => reach / n <= MAX) ?? 100_000;

export const ReachSky = memo(function ReachSky({ forecast, per }: { forecast: Forecast; per: number }) {
  const stars = Math.min(MAX, Math.round(forecast.reach / per));
  // Interleave the sizes so colours mix across the sky in the right proportions.
  const share = TIERS.map((t) => forecast.tiers.find((x) => x.tier === t)!.views / Math.max(1, forecast.views));
  const colourAt = (i: number) => {
    const p = (i * 0.7548776662) % 1;
    let sum = 0;
    for (let t = 0; t < TIERS.length; t++) { sum += share[t]; if (p < sum) return TIER_COLOUR[TIERS[t]]; }
    return TIER_COLOUR.macro;
  };
  return (
    <svg viewBox="0 0 600 240" className="w-full" aria-hidden="true">
      {SPOTS.map((s, i) => (
        <circle
          key={i} cx={s.x} cy={s.y} r={i < stars ? s.r : 1} fill={i < stars ? colourAt(i) : "var(--line)"}
          style={{ transition: "r .4s, fill .3s", transitionDelay: `${Math.min(200, i % 40 * 5)}ms` }}
        />
      ))}
    </svg>
  );
});
