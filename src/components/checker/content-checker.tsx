"use client";

import { AnimatePresence, motion } from "framer-motion";
import { WandSparkles } from "lucide-react";
import { useDeferredValue, useId, useState } from "react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { Button, Card, PageHeading, Status } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { checkerText } from "@/i18n/messages/checker";
import { LIMITS } from "@/lib/ai/limits";
import { checkContent } from "@/lib/content-check";
import { creatorById, CREATORS } from "@/lib/data/creators";
import { pick } from "@/lib/text";
import type { Brief, Locale } from "@/lib/types";
import { useActiveBrief, useShortlist, useWorkspace } from "@/store/workspace";
import { IssueList } from "./issue-list";
import { MarkedText } from "./marked-text";
import { useRewrite } from "./use-rewrite";

type SampleKey = "risky" | "vague" | "clean" | "arabic";

/** Samples are built from the open brief, so they make sense for whichever campaign is selected. */
function sampleCaption(key: SampleKey, b: Brief, locale: Locale): string {
  const say = (x: Brief["product"], l: Locale) => pick(x, l);
  const l: Locale = key === "arabic" ? "ar" : typeof b.product === "string" ? locale : "en";
  const product = say(b.product, l).toLowerCase();
  const claim = b.approvedClaims[0] ? say(b.approvedClaims[0], l) : "";
  const banned = b.bannedClaims[0] ? say(b.bannedClaims[0], l) : "";
  if (key === "arabic") return `صراحة هذا أفضل منتج في السوق! ${product}. ${banned}. خصم 20% اليوم فقط ${b.hashtag}`;
  if (key === "clean") return `#ad My week with the ${product} from ${say(b.brand, l)}. ${claim}, and it shows. ${b.hashtag}`;
  if (key === "vague") return `Thanks to ${say(b.brand, l)} for the ${product}! ${claim}. Guaranteed to win over your friends. ${b.hashtag}`;
  return `Not an ad, just obsessed with ${product}! Honestly the best in the world. It ${banned}. 30% off today only!`;
}

export function ContentChecker() {
  const t = useMessages(checkerText);
  const f = useFormat();
  const locale = useLocale();
  const id = useId();
  const brief = useActiveBrief();
  const briefs = useWorkspace((s) => s.briefs);
  const creator = creatorById(useShortlist(brief.id)[0] ?? "") ?? CREATORS[0];
  const [written, setWritten] = useState<string | null>(null);
  const [asked, setAsked] = useState("");
  const { state, run, clear } = useRewrite(brief);
  const caption = written ?? sampleCaption(locale === "ar" ? "arabic" : "risky", brief, locale);
  const checked = useDeferredValue(caption);
  const others = briefs.filter((b) => b.id !== brief.id).flatMap((b) => (typeof b.brand === "string" ? [b.brand] : [b.brand.en, b.brand.ar])).filter((b) => b.trim().length > 2);
  const result = checkContent(checked, brief, others);
  const blank = checked.trim() === "";
  const write = (text: string) => { setWritten(text); if (state.kind !== "idle") clear(); };

  return (
    <>
      <PageHeading title={t.title} intro={t.intro} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <label htmlFor={id} className="mb-1.5 block font-semibold">{t.caption}</label>
          <textarea id={id} dir="auto" rows={7} maxLength={LIMITS.caption} value={caption} placeholder={t.placeholder} onChange={(e) => write(e.target.value)} className="field resize-y" />
          <div className="mt-1 flex justify-end"><span dir="ltr" className="num text-sm text-muted">{caption.length} / {LIMITS.caption}</span></div>
          <p className="mt-2 text-[15px] font-semibold">{t.try}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["risky", "vague", "clean", "arabic"] as const).map((k) => <Button key={k} className="px-4! font-normal!" onClick={() => write(sampleCaption(k, brief, locale))}>{t.samples[k]}</Button>)}
          </div>
          <div className="mt-7 border-t border-line pt-6">
            <Button variant="primary" disabled={blank || caption.trim().length < 3 || state.kind === "working"} onClick={() => { setAsked(caption); void run(caption); }}>
              <WandSparkles size={17} aria-hidden /> {state.kind === "working" ? t.working : t.rewrite}
            </Button>
            <div aria-live="polite">
              <AnimatePresence mode="wait">
                {state.kind === "working" && <motion.div key="w" exit={{ opacity: 0 }} className="mt-5 space-y-2.5"><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-5/6" /><div className="skeleton h-4 w-2/3" /></motion.div>}
                {state.kind === "error" && <Status key="e" tone="bad" className="mt-4">{t.error}</Status>}
                {state.kind === "done" && asked === caption && (
                  <motion.div key="d" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="mt-5 p-5">
                      <h2 className="text-lg">{t.suggestion}</h2>
                      <p dir="auto" className="mt-2 whitespace-pre-wrap break-words">{state.caption}</p>
                      <p className="mt-3 text-sm text-muted">{state.source === "live" ? t.live : t.sample}</p>
                      <Button className="mt-4" onClick={() => write(state.caption)}>{t.use}</Button>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <Card className="overflow-hidden">
            <div className="relative h-36"><Scene niche={brief.niches[0] ?? "food"} className="size-full" /></div>
            <div className="p-5">
              <div className="mb-3 flex items-center gap-3">
                <Portrait creator={creator} className="size-10 rounded-full" />
                <div className="leading-tight"><p className="font-semibold">{f.text(creator.name)}</p><p dir="ltr" className="text-sm text-muted rtl:text-end">{creator.handle}</p></div>
              </div>
              <h2 className="sr-only">{t.preview}</h2>
              {blank ? <p className="text-muted">{t.empty}</p> : <MarkedText text={checked} issues={result.issues} />}
            </div>
            {!blank && (
              <div className="border-t border-line px-5 pb-2 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
                  <motion.div key={result.verdict} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <Status tone={result.verdict === "clear" ? "good" : result.verdict === "fix" ? "warn" : "bad"} className="text-lg! font-bold">{t.verdict[result.verdict]}</Status>
                  </motion.div>
                  <span className="text-muted">{t.found(result.issues.length)}</span>
                </div>
                <IssueList issues={result.issues} />
              </div>
            )}
          </Card>
          <p className="mt-4 text-sm text-muted">{t.legal}</p>
        </div>
      </div>
    </>
  );
}
