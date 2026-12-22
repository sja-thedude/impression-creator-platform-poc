"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Portrait } from "@/components/art/portrait";
import { MarkedText } from "@/components/checker/marked-text";
import { ScoreRing, useReasonText } from "@/components/matching/score";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Slider } from "@/components/ui/fields";
import { Card, Chip, SampleTag, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { checkerText } from "@/i18n/messages/checker";
import { common } from "@/i18n/messages/common";
import { homeText } from "@/i18n/messages/home";
import { forecast, PRESETS } from "@/lib/budget";
import { checkContent } from "@/lib/content-check";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { CREATORS } from "@/lib/data/creators";
import { highlights, matchCreators } from "@/lib/matching";

const brief = SAMPLE_BRIEFS[0];
const top = matchCreators(brief, CREATORS).slice(0, 3);

export function MatchPreview() {
  const t = useMessages(homeText).match;
  const c = useMessages(common);
  const f = useFormat();
  const say = useReasonText(brief);
  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{t.from(f.text(brief.campaign))}</p><SampleTag>{c.sample}</SampleTag></div>
      <ul className="divide-y divide-line">
        {top.map((m, i) => (
          <li key={m.creator.id} className="flex items-center gap-3 py-3.5 sm:gap-4">
            <Portrait creator={m.creator} className="size-14 shrink-0 rounded-2xl sm:size-16" />
            <div className="min-w-0 flex-1"><p className="font-semibold">{f.text(m.creator.name)}</p><p className="text-[15px] leading-snug text-muted">{say(m, highlights(m).good[i] ?? highlights(m).good[0])}</p></div>
            <ScoreRing score={m.score} size={60} delay={i * 0.15} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function CheckPreview() {
  const t = useMessages(homeText).check;
  const c = useMessages(checkerText);
  const [fixed, setFixed] = useState(false);
  const text = fixed ? t.fixed : t.draft;
  const result = checkContent(text, brief);
  const tone = result.verdict === "clear" ? "good" : result.verdict === "fix" ? "warn" : "bad";
  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap gap-2"><Chip active={!fixed} onClick={() => setFixed(false)}>{t.before}</Chip><Chip active={fixed} onClick={() => setFixed(true)}>{t.after}</Chip></div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={String(fixed)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="min-h-44 pt-5">
          <div className="text-lg"><MarkedText text={text} issues={result.issues} /></div>
          <div className="mt-5" aria-live="polite"><Status tone={tone} className="text-base!">{c.verdict[result.verdict]}</Status></div>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}

export function BudgetPreview() {
  const t = useMessages(homeText).budget;
  const c = useMessages(common);
  const f = useFormat();
  const [budget, setBudget] = useState(90_000);
  const result = forecast(budget, PRESETS.balanced, brief.markets);
  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-muted">{t.reach}</p><p className="num font-display text-[clamp(2.4rem,7vw,3.6rem)] font-bold leading-tight"><AnimatedNumber value={result.reach} format={(n) => f.whole(Math.round(n / 1000) * 1000)} /></p></div>
        <SampleTag>{c.sample}</SampleTag>
      </div>
      <div className="mt-5"><Slider label={t.label} value={budget} min={20_000} max={300_000} step={5_000} onChange={setBudget} output={f.money(budget)} /></div>
      <p className="mt-3 text-muted">{t.creators}: <span className="num font-semibold text-ink">{f.whole(result.creators)}</span></p>
    </Card>
  );
}
