"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Card, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { briefText } from "@/i18n/messages/console";
import { BRIEF_PARTS, briefProgress } from "@/lib/brief-progress";
import type { Brief } from "@/lib/types";

const STARS: [number, number][] = [[24, 78], [62, 34], [112, 52], [150, 18], [196, 44], [240, 26], [262, 74], [206, 92]];

/** One star per finished part. When all eight are lit the shape is complete. */
export function BriefSheet({ brief }: { brief: Brief }) {
  const t = useMessages(briefText);
  const c = useMessages(common);
  const f = useFormat();
  const progress = briefProgress(brief);
  const left = BRIEF_PARTS.filter((p) => !progress[p]).length;
  const row = (label: string, value: string) => (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-2.5 text-[15px] last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className={value ? "" : "text-muted"}>{value || t.sheet.empty}</dd>
    </div>
  );
  const names = <T extends string>(keys: T[], map: Record<T, string>) => keys.map((k) => map[k]).join(f.text({ en: ", ", ar: "، " }));

  return (
    <Card className="overflow-hidden">
      <div className="night px-5 pb-4 pt-3">
        <svg viewBox="0 0 286 110" className="w-full rtl:-scale-x-100" aria-hidden="true">
          {STARS.slice(1).map(([x, y], i) => {
            const on = progress[BRIEF_PARTS[i]] && progress[BRIEF_PARTS[i + 1]];
            return <motion.line key={i} x1={STARS[i][0]} y1={STARS[i][1]} x2={x} y2={y} stroke={on ? "var(--accent)" : "var(--line)"} strokeWidth={on ? 1.6 : 1} initial={false} animate={{ pathLength: on ? [0, 1] : 1 }} />;
          })}
          {STARS.map(([x, y], i) => {
            const on = progress[BRIEF_PARTS[i]];
            return <motion.circle key={i} cx={x} cy={y} initial={false} animate={{ r: on ? 5 : 3 }} fill={on ? "var(--accent)" : "var(--bg)"} stroke={on ? "var(--accent)" : "var(--field)"} strokeWidth="1.5" />;
          })}
        </svg>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg">{t.sheet.title}</h2>
          <span aria-live="polite">{left === 0 ? <Status tone="good">{t.sheet.ready}</Status> : <span className="text-sm text-muted">{t.sheet.left(left)}</span>}</span>
        </div>
      </div>
      <div className="p-5">
        <p className="font-display text-xl font-bold leading-snug">{f.text(brief.campaign) || t.sheet.empty}</p>
        <p className="mt-1 text-muted">{f.text(brief.keyMessage)}</p>
        <dl className="mt-3">
          {row(t.f.brand, f.text(brief.brand))}
          {row(t.f.product, f.text(brief.product))}
          {row(t.f.markets, names(brief.markets, c.market))}
          {row(t.f.ages, names(brief.ages, c.age))}
          {row(t.f.niches, names(brief.niches, c.niche))}
          {row(t.f.formats, names(brief.formats, c.format))}
          {row(t.f.budget, [f.money(brief.budget), t.sheet.creators(brief.creatorsNeeded)].join(f.text({ en: ", ", ar: "، " })))}
        </dl>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {([["say", brief.approvedClaims, Check, "text-good"], ["avoid", brief.bannedClaims, X, "text-bad"]] as const).map(([key, items, Icon, tone]) => (
            <div key={key}>
              <h3 className="font-body text-[15px] tracking-normal">{t.sheet[key]}</h3>
              <ul className="mt-1.5 space-y-1 text-[15px]">
                {items.length === 0 && <li className="text-muted">{t.sheet.empty}</li>}
                {items.map((item) => <li key={f.text(item)} className="flex gap-2"><Icon size={16} aria-hidden className={`mt-1 shrink-0 ${tone}`} />{f.text(item)}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
