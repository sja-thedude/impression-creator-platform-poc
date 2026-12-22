"use client";

import { ArrowLeft, Printer } from "lucide-react";
import { useMemo } from "react";
import { Mark } from "@/components/art/mark";
import { Button, ButtonLink, Status } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { boardText } from "@/i18n/messages/board";
import { clientText } from "@/i18n/messages/client";
import { common } from "@/i18n/messages/common";
import { checkPost } from "@/lib/board";
import { creatorById } from "@/lib/data/creators";
import { buildReport } from "@/lib/report";
import { useActiveBrief, useWorkspace } from "@/store/workspace";
import { MoneyBar, Tiles } from "./figures";
import { TimelineChart } from "./timeline-chart";

export function ReportPage() {
  const t = useMessages(clientText);
  const b = useMessages(boardText);
  const c = useMessages(common);
  const f = useFormat();
  const locale = useLocale();
  const brief = useActiveBrief();
  const all = useWorkspace((s) => s.posts);
  const posts = useMemo(() => all.filter((p) => p.briefId === brief.id), [all, brief.id]);
  const report = useMemo(() => buildReport(brief, posts), [brief, posts]);
  const coming = posts.filter((p) => p.stage !== "published").sort((x, y) => x.due.localeCompare(y.due));
  const best = report.results[0];
  const sep = f.text({ en: ", ", ar: "، " });
  const row = (label: string, value: string) => <div className="border-t border-line py-2.5"><dt className="text-sm text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>;

  return (
    <div className="mx-auto max-w-[900px] px-4 pt-8 sm:px-6 print:max-w-none print:p-0">
      <div className="no-print mb-6 flex flex-wrap justify-between gap-3">
        <ButtonLink variant="quiet" href={`/${locale}/client`}><ArrowLeft size={17} aria-hidden className="rtl:-scale-x-100" /> {t.r.back}</ButtonLink>
        <Button variant="primary" onClick={() => window.print()}><Printer size={17} aria-hidden /> {t.r.print}</Button>
      </div>
      <article className="space-y-9 rounded-card border border-line bg-surface p-5 shadow-card sm:p-10 print:space-y-6 print:rounded-none print:border-0 print:p-0">
        <header>
          <p className="hidden text-sm font-semibold print:block">{c.notice}</p>
          <div className="flex items-start justify-between gap-4 print:mt-3">
            <div>
              <p className="text-muted">{t.r.title}{sep}{f.text(brief.brand)}</p>
              <h1 className="mt-1 text-[clamp(1.9rem,5vw,3rem)]">{f.text(brief.campaign)}</h1>
              <p className="mt-2 text-muted">{f.date(brief.startDate)} – {f.date(brief.endDate)}</p>
              <p className="text-muted">{t.r.prepared} {f.date(report.asOf)}</p>
            </div>
            <Mark className="size-14 shrink-0" />
          </div>
        </header>
        {best ? (
          <>
            <section><h2 className="text-xl">{t.r.summary}</h2>
              <p className="mt-2 text-lg">{t.r.text({ live: report.results.length, views: f.compact(report.views), eng: f.compact(report.engagements), best: f.text(best.creator.name), bestViews: f.compact(best.views) })}</p>
            </section>
            <Tiles report={report} planned={posts.length} />
            <section className="break-inside-avoid"><h2 className="mb-3 text-xl">{t.timeline}</h2><TimelineChart points={report.timeline} still /></section>
          </>
        ) : <p className="text-muted">{t.noResults}</p>}
        <div className="grid gap-9 sm:grid-cols-2 print:grid-cols-2">
          <section className="break-inside-avoid"><h2 className="mb-3 text-xl">{t.r.brief}</h2>
            <dl>{row(t.r.goal, c.objective[brief.objective])}{row(t.r.message, f.text(brief.keyMessage))}{row(t.r.markets, brief.markets.map((m) => c.market[m]).join(sep))}</dl>
          </section>
          <section className="break-inside-avoid"><h2 className="mb-4 text-xl">{t.money}</h2><MoneyBar report={report} budget={brief.budget} /></section>
        </div>
        {best && (
          <section className="break-inside-avoid"><h2 className="mb-2 text-xl">{t.r.posts}</h2>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.r.posts}>
              <table className="num w-full min-w-[520px] text-[15px]">
                <thead><tr className="text-muted">{[t.creator, t.date, t.views, t.rateCol, t.fee, t.r.label].map((h) => <th key={h} scope="col" className="py-2 pe-3 text-start font-normal">{h}</th>)}</tr></thead>
                <tbody>{report.results.map(({ post, creator, views, engagements }) => {
                  const ok = checkPost(post, brief)?.disclosed;
                  return (
                    <tr key={post.id} className="border-t border-line"><th scope="row" className="py-2.5 pe-3 text-start">{f.text(creator.name)}</th><td className="pe-3">{f.day(post.due)}</td><td className="pe-3">{f.whole(views)}</td><td className="pe-3">{f.percent(engagements / views)}</td><td className="pe-3">{f.money(creator.rate)}</td><td><Status tone={ok ? "good" : "bad"}>{ok ? t.r.labelled : t.r.missing}</Status></td></tr>
                  );
                })}</tbody>
              </table>
            </div>
          </section>
        )}
        <section className="break-inside-avoid"><h2 className="mb-2 text-xl">{t.r.next}</h2>
          {coming.length === 0 && <p className="text-muted">{t.r.nextNone}</p>}
          <ul>{coming.map((p) => <li key={p.id} className="flex flex-wrap justify-between gap-x-4 border-t border-line py-2"><span>{f.text(creatorById(p.creatorId)?.name ?? "")}{sep}{c.format[p.format]}</span><span className="text-muted">{b.stage[p.stage]}{sep}{f.day(p.due)}</span></li>)}</ul>
        </section>
        <footer className="border-t border-line pt-4 text-sm text-muted"><p>{t.r.foot}</p><p>{c.notice}</p></footer>
      </article>
    </div>
  );
}
