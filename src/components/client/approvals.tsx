"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, MessageSquareText } from "lucide-react";
import { useId, useState } from "react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { Mark } from "@/components/art/mark";
import { MarkedText } from "@/components/checker/marked-text";
import { Button, Card, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { boardText } from "@/i18n/messages/board";
import { clientText } from "@/i18n/messages/client";
import { common } from "@/i18n/messages/common";
import { checkPost, type Post } from "@/lib/board";
import { checkContent } from "@/lib/content-check";
import { creatorById } from "@/lib/data/creators";
import type { Brief } from "@/lib/types";
import { useWorkspace } from "@/store/workspace";

function Approval({ post, brief, onDone }: { post: Post; brief: Brief; onDone: (message: string) => void }) {
  const t = useMessages(clientText);
  const b = useMessages(boardText);
  const c = useMessages(common);
  const f = useFormat();
  const id = useId();
  const decide = useWorkspace((s) => s.decide);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [nudge, setNudge] = useState(false);
  const creator = creatorById(post.creatorId)!;
  const name = f.text(creator.name);
  const caption = f.text(post.caption);
  const verdict = checkPost(post, brief)?.verdict ?? "stop";

  return (
    <Card className="grid overflow-hidden sm:grid-cols-[150px_1fr]">
      <div className="relative h-24 sm:h-auto"><Scene niche={creator.niche} className="absolute inset-0 size-full" /></div>
      <div className="min-w-0 p-5">
        <div className="flex items-center gap-3">
          <Portrait creator={creator} className="size-11 rounded-full" />
          <div className="leading-snug"><h3 className="font-body text-base tracking-normal">{name}</h3><p className="text-sm text-muted">{c.format[post.format]}{f.text({ en: ", ", ar: "، " })}{b.due(f.day(post.due))}</p></div>
        </div>
        <div className="mt-3"><MarkedText text={caption} issues={checkContent(caption, brief).issues} /></div>
        <div className="mt-3">
          <Status tone={verdict === "clear" ? "good" : verdict === "fix" ? "warn" : "bad"}>{b.check[verdict]}</Status>
          {verdict === "stop" && post.client !== "changes" && <p className="mt-1 text-[15px] text-muted">{t.failed}</p>}
        </div>
        {post.client === "changes" ? (
          <p className="mt-3 rounded-xl bg-raised p-3"><strong>{t.requested}:</strong> {post.note ? f.text(post.note) : ""}</p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="primary" disabled={verdict === "stop"} onClick={() => { decide(post.id, "approved"); onDone(t.approved(name)); }}><Check size={17} aria-hidden /> {t.approve}</Button>
            <Button aria-expanded={asking} onClick={() => setAsking(!asking)}><MessageSquareText size={17} aria-hidden /> {t.change}</Button>
          </div>
        )}
        <AnimatePresence initial={false}>
          {asking && post.client !== "changes" && (
            <motion.form
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="-mx-1 overflow-hidden px-1"
              onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return setNudge(true); decide(post.id, "changes", note.trim()); onDone(t.returned(name)); }}
            >
              <label htmlFor={id} className="mb-1.5 mt-4 block font-semibold">{t.noteLabel}</label>
              <textarea id={id} rows={2} maxLength={240} className="field" value={note} placeholder={t.notePlaceholder} aria-invalid={nudge} onChange={(e) => { setNote(e.target.value); setNudge(false); }} />
              {nudge && <div role="alert"><Status tone="bad" className="mt-1">{t.noteNeeded}</Status></div>}
              <div className="mb-1 mt-3 flex gap-2"><Button type="submit">{t.send}</Button><Button variant="quiet" onClick={() => setAsking(false)}>{t.cancel}</Button></div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}

export function Approvals({ brief, posts }: { brief: Brief; posts: Post[] }) {
  const t = useMessages(clientText);
  const [news, setNews] = useState("");
  const waiting = posts.filter((p) => p.stage === "review");
  return (
    <section aria-labelledby="approvals">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="approvals" className="text-2xl">{t.approvals}</h2>
        <div role="status">{news && <Status tone="good">{news}</Status>}</div>
      </div>
      <p className="mt-1 text-muted">{t.approvalsHint}</p>
      <ul className="mt-5 grid gap-4 xl:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {waiting.map((p) => <motion.li key={p.id} layout exit={{ opacity: 0, scale: 0.96 }}><Approval post={p} brief={brief} onDone={setNews} /></motion.li>)}
        </AnimatePresence>
      </ul>
      {waiting.length === 0 && <div className="rounded-card border border-dashed border-field px-6 py-12 text-center"><Mark className="mx-auto size-14 text-muted" /><p className="mx-auto mt-3 max-w-sm">{t.empty}</p></div>}
    </section>
  );
}
