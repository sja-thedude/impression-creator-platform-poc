"use client";

import { ChevronDown, FileText } from "lucide-react";
import { useMemo } from "react";
import { Scene } from "@/components/art/scene";
import { ButtonLink, Card, SampleTag } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { clientText } from "@/i18n/messages/client";
import { common } from "@/i18n/messages/common";
import { consoleText } from "@/i18n/messages/console";
import { buildReport } from "@/lib/report";
import { useActiveBrief, useWorkspace } from "@/store/workspace";
import { Approvals } from "./approvals";
import { CreatorBars, MoneyBar, Tiles } from "./figures";
import { TimelineChart } from "./timeline-chart";

export function ClientDashboard() {
  const t = useMessages(clientText);
  const c = useMessages(common);
  const untitled = useMessages(consoleText).untitled;
  const f = useFormat();
  const locale = useLocale();
  const brief = useActiveBrief();
  const briefs = useWorkspace((s) => s.briefs);
  const all = useWorkspace((s) => s.posts);
  const selectBrief = useWorkspace((s) => s.selectBrief);
  const posts = useMemo(() => all.filter((p) => p.briefId === brief.id), [all, brief.id]);
  const report = useMemo(() => buildReport(brief, posts), [brief, posts]);
  const live = report.results.length > 0;

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-8 sm:px-6 lg:pt-12">
      <div className="grid items-stretch gap-6 md:grid-cols-[1fr_300px]">
        <div>
          <p className="text-muted">{f.text(brief.brand)}</p>
          <h1 className="mt-1 text-[clamp(2rem,5.5vw,3.5rem)]">{f.text(brief.campaign) || untitled}</h1>
          <p className="mt-3 text-muted">{t.asOf(f.date(report.asOf))}</p>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold"><span className="mb-1.5 block">{t.campaign}</span>
              <select className="field" value={brief.id} onChange={(e) => selectBrief(e.target.value)}>{briefs.map((b) => <option key={b.id} value={b.id}>{f.text(b.campaign) || untitled}</option>)}</select>
            </label>
            <ButtonLink href={`/${locale}/client/report`} variant="primary"><FileText size={17} aria-hidden /> {t.report}</ButtonLink>
            <span className="pb-2"><SampleTag>{c.sample}</SampleTag></span>
          </div>
        </div>
        <div className="hidden overflow-hidden rounded-card md:block"><Scene niche={brief.niches[0] ?? "food"} className="size-full" /></div>
      </div>

      <div className="mt-9">{live ? <Tiles report={report} planned={posts.length} /> : <Card className="p-8 text-center text-muted">{t.noResults}</Card>}</div>
      <div className="mt-12"><Approvals key={brief.id} brief={brief} posts={posts} /></div>

      {live && (
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <Card className="min-w-0 p-5 sm:p-6">
            <h2 className="mb-3 text-xl">{t.timeline}</h2>
            <TimelineChart points={report.timeline} />
            <details className="group mt-3 border-t border-line">
              <summary className="flex min-h-12 list-none items-center justify-between font-semibold">{t.table}<ChevronDown size={18} aria-hidden className="transition-transform group-open:rotate-180" /></summary>
              <div className="max-h-72 overflow-auto" tabIndex={0} role="region" aria-label={t.timeline}>
                <table className="num w-full text-[15px]">
                  <thead><tr className="text-muted">{[t.date, t.delivered, t.planned].map((h) => <th key={h} scope="col" className="sticky top-0 bg-surface py-2 text-start font-normal">{h}</th>)}</tr></thead>
                  <tbody>{report.timeline.map((p) => <tr key={p.date} className="border-t border-line"><th scope="row" className="py-1.5 text-start font-normal">{f.day(p.date)}</th><td>{p.delivered === null ? "" : f.whole(p.delivered)}</td><td>{f.whole(p.planned)}</td></tr>)}</tbody>
                </table>
              </div>
            </details>
          </Card>
          <div className="space-y-6">
            <Card className="p-5 sm:p-6"><h2 className="mb-4 text-xl">{t.byCreator}</h2><CreatorBars report={report} /></Card>
            <Card className="p-5 sm:p-6"><h2 className="mb-4 text-xl">{t.money}</h2><MoneyBar report={report} budget={brief.budget} /></Card>
          </div>
        </div>
      )}
    </div>
  );
}
