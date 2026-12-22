"use client";

import { motion } from "framer-motion";
import { Portrait } from "@/components/art/portrait";
import { Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { clientText } from "@/i18n/messages/client";
import type { Report } from "@/lib/report";

export function Tiles({ report, planned }: { report: Report; planned: number }) {
  const t = useMessages(clientText);
  const f = useFormat();
  const gap = report.plannedToDate ? report.views / report.plannedToDate - 1 : 0;
  const size = f.percent(Math.round(Math.abs(gap) * 100) / 100);
  const tiles = [
    { label: t.views, value: f.compact(report.views), note: Math.abs(gap) < 0.01 ? <Status tone="good">{t.onPlan}</Status> : gap > 0 ? <Status tone="good">{t.ahead(size)}</Status> : <Status tone="warn">{t.behind(size)}</Status> },
    { label: t.engagements, value: f.compact(report.engagements), note: t.rate(f.percent(report.engagementRate)) },
    { label: t.cost, value: f.money(report.costPerThousand), note: null },
    { label: t.posts, value: f.whole(report.results.length), note: t.ofPosts(planned) },
  ];
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-card border border-line bg-line gap-px lg:grid-cols-4 print:grid-cols-4">
      {tiles.map((x) => (
        <div key={x.label} className="bg-surface p-4 sm:p-5">
          <dt className="text-sm leading-snug text-muted">{x.label}</dt>
          <dd className="mt-1 text-[clamp(1.5rem,4vw,2.1rem)] font-bold leading-tight">{x.value}</dd>
          <dd className="mt-1 text-sm text-muted">{x.note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CreatorBars({ report }: { report: Report }) {
  const f = useFormat();
  const top = report.results[0]?.views ?? 1;
  return (
    <ul className="space-y-3">
      {report.results.map(({ post, creator, views }) => (
        <li key={post.id} className="grid grid-cols-[2.5rem_1fr] items-center gap-3">
          <Portrait creator={creator} className="size-10 rounded-full" />
          <div>
            <div className="flex justify-between gap-3 text-[15px]"><span>{f.text(creator.name)}</span><span className="num font-semibold">{f.compact(views)}</span></div>
            <div className="mt-1 h-3" aria-hidden="true">
              <motion.div className="h-full origin-left rounded-e bg-c1 rtl:origin-right" style={{ width: `${(views / top) * 100}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.7 }} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MoneyBar({ report, budget }: { report: Report; budget: number }) {
  const t = useMessages(clientText);
  const f = useFormat();
  const total = Math.max(budget, report.spent + report.committed);
  const parts = [
    { key: "spent", value: report.spent, colour: "bg-c1" },
    { key: "committed", value: report.committed, colour: "bg-c2" },
    { key: "left", value: Math.max(0, report.left), colour: "bg-line" },
  ] as const;
  return (
    <div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {parts.map((p) => p.value > 0 && <div key={p.key} className={p.colour} style={{ width: `${(p.value / total) * 100}%` }} />)}
      </div>
      <dl className="mt-3 space-y-1.5">
        {parts.map((p) => (
          <div key={p.key} className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted"><span className={`size-2.5 rounded-sm ${p.colour}`} aria-hidden />{t[p.key]}</dt>
            <dd className="num font-semibold">{f.money(p.value)}</dd>
          </div>
        ))}
        {report.left < 0 && <div className="flex justify-between gap-3"><dt><Status tone="bad">{t.over}</Status></dt><dd className="num font-semibold">{f.money(-report.left)}</dd></div>}
      </dl>
    </div>
  );
}
