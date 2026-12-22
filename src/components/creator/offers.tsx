"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Mark } from "@/components/art/mark";
import { Scene } from "@/components/art/scene";
import { ScoreRing } from "@/components/matching/score";
import { Button } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { creatorText } from "@/i18n/messages/creator";
import { briefReady } from "@/lib/brief-progress";
import { scoreCreator } from "@/lib/matching";
import type { Creator } from "@/lib/types";
import { useWorkspace } from "@/store/workspace";

export function Offers({ creator, onNews }: { creator: Creator; onNews: (text: string) => void }) {
  const t = useMessages(creatorText);
  const f = useFormat();
  const { briefs, posts, declined, acceptOffer, declineOffer } = useWorkspace();
  const offers = briefs.filter((b) => briefReady(b) && !declined.includes(b.id) && !posts.some((p) => p.briefId === b.id && p.creatorId === creator.id));
  if (!offers.length) return <div className="px-6 py-16 text-center"><Mark className="mx-auto size-14 text-muted" /><p className="mt-3">{t.noOffers}</p></div>;
  return (
    <ul className="space-y-4 p-4">
      <AnimatePresence initial={false} mode="popLayout">
        {offers.map((b) => (
          <motion.li key={b.id} layout exit={{ opacity: 0, scale: 0.95 }} className="overflow-hidden rounded-card border border-line bg-surface">
            <Scene niche={b.niches[0]} className="block h-28 w-full" />
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm text-muted">{f.text(b.brand)}</p><h3 className="text-lg">{f.text(b.campaign)}</h3></div>
                <ScoreRing score={scoreCreator(b, creator).score} size={56} />
              </div>
              <p className="mt-2 text-muted">{f.text(b.keyMessage)}</p>
              <dl className="mt-3 flex gap-8">
                <div><dt className="text-sm text-muted">{t.fee}</dt><dd className="num font-semibold">{f.money(creator.rate)}</dd></div>
                <div><dt className="text-sm text-muted">{t.dates}</dt><dd className="font-semibold">{f.day(b.startDate)} – {f.day(b.endDate)}</dd></div>
              </dl>
              <div className="mt-4 flex gap-2">
                <Button variant="primary" className="flex-1" onClick={() => { acceptOffer(b.id, creator.id); onNews(t.accepted); }}>{t.accept}</Button>
                <Button onClick={() => { declineOffer(b.id); onNews(t.declined); }}>{t.decline}</Button>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
