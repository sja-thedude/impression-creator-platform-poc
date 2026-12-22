"use client";

import { motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Slider, Stepper } from "@/components/ui/fields";
import { Button, Card, PageHeading, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { budgetText } from "@/i18n/messages/budget";
import { common } from "@/i18n/messages/common";
import { forecast, PRESETS, rebalance, TIER_FACTS, type Mix } from "@/lib/budget";
import { TIERS } from "@/lib/types";
import { useActiveBrief, useWorkspace } from "@/store/workspace";
import { peoplePerStar, ReachSky, TIER_COLOUR } from "./reach-sky";

const PRESET_KEYS = ["balanced", "community", "headline"] as const;
const same = (a: Mix, b: Mix) => TIERS.every((t) => a[t] === b[t]);

export function BudgetSimulator() {
  const t = useMessages(budgetText);
  const c = useMessages(common);
  const f = useFormat();
  const brief = useActiveBrief();
  const updateBrief = useWorkspace((s) => s.updateBrief);
  const [trial, setTrial] = useState<{ brief: string; amount: number } | null>(null);
  const [mix, setMix] = useState<Mix>(PRESETS.balanced);
  const [posts, setPosts] = useState(1);
  const budget = trial?.brief === brief.id ? trial.amount : brief.budget;
  const result = useMemo(() => forecast(budget, mix, brief.markets, posts), [budget, mix, brief.markets, posts]);
  const per = peoplePerStar(result.reach);
  const rows = [
    ...PRESET_KEYS.map((k) => ({ key: k as string, name: t.preset[k], reach: forecast(budget, PRESETS[k], brief.markets, posts).reach, mine: same(mix, PRESETS[k]) })),
    ...(PRESET_KEYS.some((k) => same(mix, PRESETS[k])) ? [] : [{ key: "yours", name: t.yours, reach: result.reach, mine: true }]),
  ];
  const top = Math.max(1, ...rows.map((r) => r.reach));
  const facts = [
    [t.creators, result.creators, f.whole],
    [t.engagements, result.engagements, f.compact],
    [t.cost, result.costPerThousand, f.money],
    [t.spare, result.unspent, f.money],
  ] as const;

  return (
    <>
      <PageHeading title={t.title} intro={t.intro} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="min-w-0 space-y-7">
          <Slider label={t.budget} min={5000} max={300000} step={1000} value={budget} output={f.money(budget)} onChange={(amount) => setTrial({ brief: brief.id, amount })} />
          <Stepper label={t.posts} value={posts} min={1} max={4} onChange={setPosts} less={t.fewer} more={t.more} />
          <fieldset className="border-t border-line pt-6">
            <legend className="float-start mb-1 w-full font-display text-xl font-bold">{t.mix}</legend>
            <p className="clear-both text-[15px] text-muted">{t.mixHint}</p>
            <p className="mt-4 text-[15px] font-semibold">{t.start}</p>
            <div className="mb-5 mt-2 flex flex-wrap gap-2">
              {PRESET_KEYS.map((k) => <Button key={k} aria-pressed={same(mix, PRESETS[k])} className={same(mix, PRESETS[k]) ? "border-accent-text! bg-accent/15 px-4!" : "px-4! font-normal!"} onClick={() => setMix(PRESETS[k])}>{t.preset[k]}</Button>)}
            </div>
            {TIERS.map((tier) => (
              <div key={tier} className="mb-2">
                <Slider label={c.tier[tier]} min={0} max={100} step={1} value={mix[tier]} output={f.percent(mix[tier] / 100)} onChange={(v) => setMix((m) => rebalance(m, tier, v))} />
                <p className="-mt-2 flex items-center gap-2 text-sm text-muted">
                  <span className="size-2.5 rounded-full" style={{ background: TIER_COLOUR[tier] }} aria-hidden />
                  {t.followers(f.compact(TIER_FACTS[tier].followers))}, {f.money(TIER_FACTS[tier].fee)}
                </p>
              </div>
            ))}
          </fieldset>
          <Button onClick={() => updateBrief(brief.id, { budget })} disabled={budget === brief.budget}>
            {budget === brief.budget && <Check size={17} aria-hidden />} {budget === brief.budget ? t.saved : t.save}
          </Button>
          <div aria-hidden="true" className="sticky bottom-3 z-10 flex items-baseline justify-between gap-3 rounded-xl border border-accent-text bg-surface px-4 py-3 shadow-card xl:hidden">
            <span className="text-sm text-muted">{t.reach}</span>
            <AnimatedNumber value={result.reach} format={f.compact} className="text-xl font-bold" />
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <div className="night overflow-hidden rounded-card border border-line">
            <ReachSky forecast={result} per={per} />
            <div className="px-5 pb-5">
              <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                {TIERS.map((tier) => <span key={tier} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: TIER_COLOUR[tier] }} aria-hidden />{c.tier[tier]}</span>)}
                <span>{t.star(f.whole(per))}</span>
              </div>
              <h2 className="font-body text-base font-normal tracking-normal text-muted">{t.reach}</h2>
              <AnimatedNumber value={result.reach} format={f.compact} className="font-body text-[clamp(3rem,9vw,4.75rem)] font-bold leading-none" />
              <p className="mt-2 text-muted">{result.creators > 0 ? t.range(f.compact(result.low), f.compact(result.high)) : <Status tone="warn">{t.none}</Status>}</p>
            </div>
            <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
              {facts.map(([label, value, format], i) => (
                <div key={label} className={`p-4 sm:px-5 ${i % 2 ? "border-s border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-s" : ""}`}>
                  <dt className="text-sm leading-snug text-muted">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold"><AnimatedNumber value={value} format={format} /></dd>
                </div>
              ))}
            </dl>
          </div>

          <Card className="p-5">
            <h2 className="text-lg">{t.compare}</h2>
            <p className="text-[15px] text-muted">{t.compareHint}</p>
            <ul className="mt-4 space-y-3.5">
              {rows.map((r) => (
                <li key={r.key}>
                  <div className="flex justify-between gap-3 text-[15px]"><span className={r.mine ? "font-semibold" : ""}>{r.name}</span><span className="num font-semibold">{f.compact(r.reach)}</span></div>
                  <div className="mt-1.5 h-4" aria-hidden="true">
                    <motion.div className={`h-full rounded-e ${r.mine ? "bg-c1" : "bg-field"}`} initial={false} animate={{ width: `${(r.reach / top) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <details className="group rounded-card border border-line px-5">
            <summary className="flex min-h-12 list-none items-center justify-between font-semibold">{t.table}<ChevronDown size={18} aria-hidden className="transition-transform group-open:rotate-180" /></summary>
            <div className="overflow-x-auto pb-4">
              <table className="num w-full min-w-[430px] text-start text-[15px]">
                <thead><tr className="border-b border-line text-muted">{[t.size, t.share, t.creators, t.spend, t.views].map((h) => <th key={h} scope="col" className="py-2 pe-3 text-start font-normal">{h}</th>)}</tr></thead>
                <tbody>{result.tiers.map((r) => <tr key={r.tier} className="border-b border-line last:border-0"><th scope="row" className="py-2 pe-3 text-start font-semibold">{c.tier[r.tier]}</th><td className="pe-3">{f.percent(r.share)}</td><td className="pe-3">{f.whole(r.creators)}</td><td className="pe-3">{f.money(r.spend)}</td><td>{f.compact(r.views)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
          <div><h2 className="text-lg">{t.how}</h2><p className="mt-1.5 text-muted">{t.howText}</p></div>
        </div>
      </div>
    </>
  );
}
