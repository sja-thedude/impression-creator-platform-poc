"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, ChevronDown, Plus } from "lucide-react";
import { useId, useState } from "react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { Button, Card } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { matchText } from "@/i18n/messages/matching";
import { highlights, type Match } from "@/lib/matching";
import { tierOf } from "@/lib/tier";
import type { Brief } from "@/lib/types";
import { Breakdown, ScoreRing, useReasonText } from "./score";

export function MatchCard({ match, brief, picked, onToggle, order }: { match: Match; brief: Brief; picked: boolean; onToggle: () => void; order: number }) {
  const t = useMessages(matchText);
  const c = useMessages(common);
  const f = useFormat();
  const say = useReasonText(brief);
  const [open, setOpen] = useState(false);
  const panel = useId();
  const { creator } = match;
  const { good, weak } = highlights(match);
  const stats = [
    [t.followers, `${f.compact(creator.followers)} (${c.tier[tierOf(creator.followers)]})`],
    [t.engagement, f.percent(creator.engagement)],
    [t.fee, f.money(creator.rate)],
  ];
  return (
    <motion.li layout="position" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(order, 6) * 0.04, duration: 0.4 }}>
      <Card className={clsx("overflow-hidden transition-colors", picked && "border-accent-text")}>
        <div className="grid sm:grid-cols-[190px_1fr]">
          <div className="relative h-32 overflow-hidden sm:h-auto">
            <Scene niche={creator.niche} className="absolute inset-0 size-full" />
            <Portrait creator={creator} className="absolute bottom-3 start-4 size-20 rounded-full border-[3px] border-surface sm:start-1/2 sm:top-1/2 sm:bottom-auto sm:size-28 sm:-translate-1/2 rtl:sm:translate-x-1/2" />
          </div>
          <div className="min-w-0 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-xl">{f.text(creator.name)}</h2>
                <p className="mt-1 text-muted">{c.niche[creator.niche]}{f.text({ en: ", ", ar: "، " })}{f.text(creator.city)}</p>
                <p dir="ltr" className="text-sm text-muted rtl:text-end">{creator.handle}</p>
              </div>
              <ScoreRing score={match.score} delay={Math.min(order, 6) * 0.05} />
            </div>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              {stats.map(([label, value]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="num font-semibold">{value}</dd></div>)}
            </dl>
            <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-2">
              <div>
                <h3 className="font-body text-[15px] tracking-normal">{t.good}</h3>
                <ul className="mt-1.5 space-y-1 text-[15px]">
                  {good.map((r) => <li key={r.factor} className="flex gap-2"><Check size={16} strokeWidth={2.6} aria-hidden className="mt-1 shrink-0 text-good" />{say(match, r)}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="font-body text-[15px] tracking-normal">{t.weak}</h3>
                <ul className="mt-1.5 space-y-1 text-[15px]">
                  {weak.length === 0 && <li className="text-muted">{t.noWeak}</li>}
                  {weak.map((r) => <li key={r.factor} className="flex gap-2"><AlertTriangle size={16} aria-hidden className="mt-1 shrink-0 text-warn" />{say(match, r)}</li>)}
                </ul>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant={picked ? "secondary" : "primary"} onClick={onToggle} aria-pressed={picked}>
                {picked ? <Check size={17} aria-hidden /> : <Plus size={17} aria-hidden />} {picked ? t.added : t.add}
              </Button>
              <Button variant="quiet" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
                {t.full} <ChevronDown size={17} aria-hidden className={clsx("transition-transform", open && "rotate-180")} />
              </Button>
            </div>
            <div id={panel}>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="pt-5"><Breakdown match={match} brief={brief} /></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Card>
    </motion.li>
  );
}
