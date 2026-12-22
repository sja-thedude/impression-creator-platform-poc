"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ChipGroup, ClaimList, Field, Slider, Stepper } from "@/components/ui/fields";
import { Button, PageHeading, Status } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { briefText } from "@/i18n/messages/console";
import { BRIEF_PARTS, briefProgress } from "@/lib/brief-progress";
import { AGES, FORMATS, LANGUAGES, MARKETS, NICHES, OBJECTIVES, TONES, type Brief } from "@/lib/types";
import { useActiveBrief, useWorkspace } from "@/store/workspace";
import { AiDraft } from "./ai-draft";
import { BriefSheet } from "./brief-sheet";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line pt-7">
    <h2 className="text-xl">{title}</h2>
    <div className="mt-5 space-y-6">{children}</div>
  </section>
);

export function BriefBuilder() {
  const t = useMessages(briefText);
  const c = useMessages(common);
  const f = useFormat();
  const locale = useLocale();
  const router = useRouter();
  const brief = useActiveBrief();
  const updateBrief = useWorkspace((s) => s.updateBrief);
  const [asked, setAsked] = useState(false);
  const set = (patch: Partial<Brief>) => updateBrief(brief.id, patch);
  const progress = briefProgress(brief);
  const missing = BRIEF_PARTS.filter((p) => !progress[p]);

  const input = (key: "campaign" | "brand" | "product", max: number) => (
    <Field label={t.f[key]}>
      {(id) => <input id={id} className="field" maxLength={max} value={f.text(brief[key])} onChange={(e) => set({ [key]: e.target.value })} />}
    </Field>
  );

  return (
    <>
      <PageHeading title={t.title} intro={t.intro} />
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-9">
          <AiDraft key={brief.id} brief={brief} onApply={set} />
          <Section title={t.sections.basics}>
            <div className="grid gap-5 sm:grid-cols-2">{input("campaign", 60)}{input("brand", 60)}</div>
            {input("product", 80)}
            <ChipGroup single label={t.f.objective} options={OBJECTIVES} names={c.objective} value={[brief.objective]} onChange={([objective]) => set({ objective })} />
          </Section>
          <Section title={t.sections.audience}>
            <ChipGroup label={t.f.markets} options={MARKETS} names={c.market} value={brief.markets} onChange={(markets) => set({ markets })} />
            <ChipGroup label={t.f.ages} options={AGES} names={c.age} value={brief.ages} onChange={(ages) => set({ ages })} />
          </Section>
          <Section title={t.sections.creators}>
            <ChipGroup label={t.f.niches} options={NICHES} names={c.niche} value={brief.niches} onChange={(niches) => set({ niches })} />
            <ChipGroup label={t.f.languages} options={LANGUAGES} names={c.language} value={brief.languages} onChange={(languages) => set({ languages })} />
            <ChipGroup label={t.f.formats} options={FORMATS} names={c.format} value={brief.formats} onChange={(formats) => set({ formats })} />
            <ChipGroup label={t.f.tones} options={TONES} names={c.tone} value={brief.tones} onChange={(tones) => set({ tones })} />
          </Section>
          <Section title={t.sections.message}>
            <Field label={t.f.keyMessage}>
              {(id) => <textarea id={id} rows={2} className="field" maxLength={160} value={f.text(brief.keyMessage)} onChange={(e) => set({ keyMessage: e.target.value })} />}
            </Field>
            <div className="grid gap-6 md:grid-cols-2">
              <ClaimList label={t.f.approved} items={brief.approvedClaims} onChange={(approvedClaims) => set({ approvedClaims })} add={t.addClaim} placeholder={t.claimPlaceholder} remove={t.remove} />
              <ClaimList label={t.f.banned} items={brief.bannedClaims} onChange={(bannedClaims) => set({ bannedClaims })} add={t.addClaim} placeholder={t.claimPlaceholder} remove={t.remove} />
            </div>
          </Section>
          <Section title={t.sections.plan}>
            <Slider label={t.f.budget} min={5000} max={300000} step={1000} value={brief.budget} onChange={(budget) => set({ budget })} output={f.money(brief.budget)} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Stepper label={t.f.creators} min={1} max={12} value={brief.creatorsNeeded} onChange={(creatorsNeeded) => set({ creatorsNeeded })} less={t.fewer} more={t.more} />
              <Field label={t.f.hashtag}>
                {(id) => <input id={id} dir="auto" className="field" maxLength={41} value={brief.hashtag} onChange={(e) => { const v = e.target.value.replace(/[^\p{L}\p{N}_]/gu, ""); set({ hashtag: v ? `#${v}` : "" }); }} />}
              </Field>
              <Field label={t.f.start}>{(id) => <input id={id} type="date" className="field" value={brief.startDate} onChange={(e) => set({ startDate: e.target.value })} />}</Field>
              <Field label={t.f.end}>{(id) => <input id={id} type="date" className="field" min={brief.startDate} value={brief.endDate} onChange={(e) => set({ endDate: e.target.value })} />}</Field>
            </div>
          </Section>
          <div className="border-t border-line pt-7">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" onClick={() => (missing.length ? setAsked(true) : router.push(`/${locale}/console/matches`))}>
                {t.next} <ArrowRight size={18} aria-hidden className="rtl:-scale-x-100" />
              </Button>
              <span className="text-sm text-muted">{t.saved}</span>
            </div>
            <div role="alert">
              {asked && missing.length > 0 && (
                <div className="mt-4">
                  <Status tone="bad">{t.missing}</Status>
                  <ul className="mt-1 list-disc ps-6">{missing.map((p) => <li key={p}>{t.parts[p]}</li>)}</ul>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="xl:sticky xl:top-32 xl:self-start"><BriefSheet brief={brief} /></div>
      </div>
    </>
  );
}
