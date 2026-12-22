"use client";

import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useFormat, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { matchText } from "@/i18n/messages/matching";
import { FACTORS, WEIGHTS, type Match, type MatchReason } from "@/lib/matching";
import type { Brief } from "@/lib/types";

const R = 34;
const LENGTH = 2 * Math.PI * R;

export function ScoreRing({ score, size = 84, delay = 0 }: { score: number; size?: number; delay?: number }) {
  const t = useMessages(matchText);
  const ref = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || !number.current) return;
    if (reduced) { number.current.textContent = String(score); shown.current = score; return; }
    const controls = animate(shown.current, score, {
      duration: 0.9, delay, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { shown.current = v; if (number.current) number.current.textContent = String(Math.round(v)); },
    });
    return () => controls.stop();
  }, [inView, score, delay, reduced]);

  return (
    <div ref={ref} role="img" aria-label={`${t.score}: ${t.outOf(score)}`} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={R} fill="none" stroke="var(--line)" strokeWidth="5" />
        <motion.circle
          cx="40" cy="40" r={R} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeDasharray={LENGTH}
          initial={{ strokeDashoffset: LENGTH }}
          animate={{ strokeDashoffset: inView ? LENGTH * (1 - score / 100) : LENGTH }}
          transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span ref={number} aria-hidden className="font-display font-bold" style={{ fontSize: size * 0.3 }}>{score}</span>
    </div>
  );
}

/** Turns a scored factor into a sentence. */
export function useReasonText(brief: Brief) {
  const t = useMessages(matchText);
  const c = useMessages(common);
  const f = useFormat();
  const sep = f.text({ en: ", ", ar: "، " });
  return (match: Match, r: MatchReason) =>
    t.say[r.factor]({
      percent: f.percent(Math.round(r.value * 100) / 100),
      markets: brief.markets.map((m) => c.market[m]).join(sep),
      topic: c.niche[match.creator.niche],
      also: match.creator.also.map((n) => c.niche[n]).join(sep),
      count: r.factor === "topic" ? (r.fit > 0 ? 1 : 0) : Math.round(r.value),
      wanted: r.factor === "language" ? brief.languages.length : r.factor === "format" ? brief.formats.length : brief.tones.length,
      over: f.percent(Math.max(0, Math.round((r.value - 1) * 100) / 100)),
      strong: r.fit >= 0.75,
    });
}

export function Breakdown({ match, brief }: { match: Match; brief: Brief }) {
  const t = useMessages(matchText);
  const say = useReasonText(brief);
  return (
    <dl className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
      {FACTORS.map((factor, i) => {
        const r = match.reasons.find((x) => x.factor === factor)!;
        return (
          <div key={factor}>
            <dt className="flex justify-between gap-3 text-[15px] font-semibold">
              {t.factor[factor]} <span className="num font-normal text-muted">{t.points(String(Math.round(r.points)), WEIGHTS[factor])}</span>
            </dt>
            <dd>
              <span className="my-1.5 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <motion.span className="block h-full origin-left rounded-full bg-accent rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: r.fit }} transition={{ delay: i * 0.04, duration: 0.6 }} />
              </span>
              <span className="text-sm text-muted">{say(match, r)}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
