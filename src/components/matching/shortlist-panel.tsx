"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Portrait } from "@/components/art/portrait";
import { Card, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { matchText } from "@/i18n/messages/matching";
import { creatorById } from "@/lib/data/creators";
import type { Brief, Creator } from "@/lib/types";
import { useShortlist, useWorkspace } from "@/store/workspace";

export function ShortlistPanel({ brief }: { brief: Brief }) {
  const t = useMessages(matchText);
  const f = useFormat();
  const toggle = useWorkspace((s) => s.toggleShortlist);
  const picked = useShortlist(brief.id).map(creatorById).filter((c): c is Creator => Boolean(c));
  const total = picked.reduce((sum, c) => sum + c.rate, 0);
  const left = brief.budget - total;
  return (
    <Card className="p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg">{t.shortlist}</h2>
        <span className="text-sm text-muted" aria-live="polite">{t.of(picked.length, brief.creatorsNeeded)}</span>
      </div>
      {picked.length === 0 && <p className="mt-3 text-muted">{t.emptyShort}</p>}
      <ul className="mt-2">
        <AnimatePresence initial={false}>
          {picked.map((c) => (
            <motion.li key={c.id} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 border-b border-line py-1.5">
              <Portrait creator={c} className="size-10 rounded-full" />
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold leading-tight">{f.text(c.name)}</span><span className="num text-sm text-muted">{f.money(c.rate)}</span></span>
              <button type="button" aria-label={`${t.removeFrom}: ${f.text(c.name)}`} onClick={() => toggle(brief.id, c.id)} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink"><X size={17} aria-hidden /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <dl className="mt-4 space-y-1">
        <div className="flex justify-between gap-3"><dt className="text-muted">{t.fees}</dt><dd className="num font-semibold">{f.money(total)}</dd></div>
        <div className="flex justify-between gap-3">
          <dt className={left < 0 ? "" : "text-muted"}>{left < 0 ? <Status tone="bad">{t.over}</Status> : t.left}</dt>
          <dd className="num font-semibold">{f.money(Math.abs(left))}</dd>
        </div>
      </dl>
    </Card>
  );
}
