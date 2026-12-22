"use client";

import { AnimatePresence } from "framer-motion";
import { Orbit } from "lucide-react";
import { useMemo, useState } from "react";
import { Mark } from "@/components/art/mark";
import { Button, ButtonLink, Chip, PageHeading } from "@/components/ui/primitives";
import { useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { matchText } from "@/i18n/messages/matching";
import { CREATORS } from "@/lib/data/creators";
import { matchCreators } from "@/lib/matching";
import { NICHES, type Niche } from "@/lib/types";
import { useActiveBrief, useShortlist, useWorkspace } from "@/store/workspace";
import { MatchCard } from "./match-card";
import { ShortlistPanel } from "./shortlist-panel";

export function MatchList() {
  const t = useMessages(matchText);
  const c = useMessages(common);
  const locale = useLocale();
  const brief = useActiveBrief();
  const picked = useShortlist(brief.id);
  const toggle = useWorkspace((s) => s.toggleShortlist);
  const [strong, setStrong] = useState(false);
  const [topic, setTopic] = useState<Niche | "any">("any");
  const all = useMemo(() => matchCreators(brief, CREATORS), [brief]);
  const shown = all.filter((m) => (!strong || m.score >= 75) && (topic === "any" || m.creator.niche === topic));
  const clear = () => { setStrong(false); setTopic("any"); };

  return (
    <>
      <PageHeading title={t.title} intro={t.intro} aside={<ButtonLink href={`/${locale}/console/constellation`}><Orbit size={17} aria-hidden /> {t.explore}</ButtonLink>} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 xl:order-none">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Chip active={!strong} onClick={() => setStrong(false)}>{t.show}</Chip>
            <Chip active={strong} onClick={() => setStrong(true)}>{t.best}</Chip>
            <label className="flex items-center gap-2 text-[15px]">
              <span className="sr-only">{t.topics}</span>
              <select className="field" value={topic} onChange={(e) => setTopic(e.target.value as Niche | "any")}>
                <option value="any">{t.anyTopic}</option>
                {NICHES.map((n) => <option key={n} value={n}>{c.niche[n]}</option>)}
              </select>
            </label>
            <span className="text-muted" aria-live="polite">{t.results(shown.length)}</span>
          </div>
          {shown.length === 0 && (
            <div className="rounded-card border border-dashed border-field px-6 py-14 text-center">
              <Mark className="mx-auto size-16 text-muted" />
              <p className="mt-4">{t.none}</p>
              <Button className="mt-4" onClick={clear}>{t.clear}</Button>
            </div>
          )}
          <ul className="space-y-5">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((m, i) => (
                <MatchCard key={m.creator.id} match={m} brief={brief} order={i} picked={picked.includes(m.creator.id)} onToggle={() => toggle(brief.id, m.creator.id)} />
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <div className="order-first xl:order-none xl:sticky xl:top-32 xl:self-start"><ShortlistPanel brief={brief} /></div>
      </div>
    </>
  );
}
