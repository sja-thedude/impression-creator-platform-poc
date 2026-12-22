"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, List, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Portrait } from "@/components/art/portrait";
import { ScoreRing, useReasonText } from "@/components/matching/score";
import { Button, ButtonLink, Card, PageHeading, Status } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { constellationText } from "@/i18n/messages/constellation";
import { matchText } from "@/i18n/messages/matching";
import { CREATORS } from "@/lib/data/creators";
import { highlights, matchCreators } from "@/lib/matching";
import { useActiveBrief, useShortlist, useWorkspace } from "@/store/workspace";
import { Sky } from "./sky";

export function Constellation() {
  const t = useMessages(constellationText);
  const m = useMessages(matchText);
  const c = useMessages(common);
  const f = useFormat();
  const locale = useLocale();
  const brief = useActiveBrief();
  const shortlist = useShortlist(brief.id);
  const toggle = useWorkspace((s) => s.toggleShortlist);
  const say = useReasonText(brief);
  const matches = useMemo(() => matchCreators(brief, CREATORS), [brief]);
  const [selected, setSelected] = useState<string | null>(null);
  const match = matches.find((x) => x.creator.id === selected) ?? matches[0];
  const { good, weak } = highlights(match);
  const picked = shortlist.includes(match.creator.id);

  return (
    <>
      <PageHeading title={t.title} intro={t.intro} aside={<ButtonLink href={`/${locale}/console/matches`}><List size={17} aria-hidden /> {t.list}</ButtonLink>} />
      <Sky matches={matches} shortlist={shortlist} selected={match.creator.id} onSelect={setSelected} title={f.text(brief.campaign) || t.brief} />
      <div aria-live="polite" className="mt-5">
        <AnimatePresence mode="wait">
          <motion.div key={match.creator.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <Card className="grid gap-5 p-5 md:grid-cols-[auto_1fr_auto] md:items-center">
              <div className="flex items-center gap-4">
                <Portrait creator={match.creator} className="size-20 rounded-full" />
                <div>
                  <h2 className="text-xl">{f.text(match.creator.name)}</h2>
                  <p className="text-muted">{c.niche[match.creator.niche]}{f.text({ en: ", ", ar: "، " })}{f.text(match.creator.city)}</p>
                  <p className="num text-sm text-muted">{f.compact(match.creator.followers)}, {f.money(match.creator.rate)}</p>
                </div>
              </div>
              <ul className="space-y-1">
                {good.slice(0, 2).map((r) => <li key={r.factor}><Status tone="good" className="items-start font-normal! text-[15px]!"><span className="text-ink">{say(match, r)}</span></Status></li>)}
                {weak.slice(0, 1).map((r) => <li key={r.factor}><Status tone="warn" className="items-start font-normal! text-[15px]!"><span className="text-ink">{say(match, r)}</span></Status></li>)}
              </ul>
              <div className="flex items-center gap-4 md:flex-col">
                <ScoreRing score={match.score} size={72} />
                <Button variant={picked ? "secondary" : "primary"} aria-pressed={picked} onClick={() => toggle(brief.id, match.creator.id)}>
                  {picked ? <Check size={17} aria-hidden /> : <Plus size={17} aria-hidden />} {picked ? m.added : m.add}
                </Button>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
