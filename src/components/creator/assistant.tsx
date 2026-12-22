"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { SendHorizontal } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "@/components/art/mark";
import { Status } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { creatorText } from "@/i18n/messages/creator";
import { askAi } from "@/lib/ai/client";
import { LIMITS } from "@/lib/ai/limits";
import { briefContext } from "@/lib/brief-context";
import type { Brief, Creator } from "@/lib/types";

type Turn = { role: "user" | "assistant"; text: string; source?: "live" | "sample" };

export function Assistant({ creator, brief, due }: { creator: Creator; brief: Brief; due: string }) {
  const t = useMessages(creatorText).help;
  const f = useFormat();
  const locale = useLocale();
  const id = useId();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const name = f.text(creator.name).split(" ")[0];

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [turns, busy]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    const history = turns.slice(-LIMITS.historyItems).map(({ role, text }) => ({ role, text: text.slice(0, LIMITS.historyItem) }));
    setTurns((x) => [...x, { role: "user", text: message }]);
    setDraft("");
    setFailed(false);
    setBusy(true);
    try {
      const reply = await askAi<"assistant">({ task: "assistant", locale, message, history, creator: name, due: due ? f.date(due) : "", brief: briefContext(brief, locale) });
      setTurns((x) => [...x, { role: "assistant", text: reply.data.answer, source: reply.source }]);
    } catch {
      setTurns((x) => x.slice(0, -1));
      setDraft(message);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const bubble = (turn: Turn, key: number | string) => (
    <motion.div key={key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx("max-w-[86%]", turn.role === "user" ? "ms-auto" : "me-auto")}>
      <div dir="auto" className={clsx("whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5", turn.role === "user" ? "rounded-ee-md bg-accent text-accent-ink" : "rounded-es-md bg-raised")}>{turn.text}</div>
      {turn.source && <p className="mt-1 text-[13px] text-muted">{turn.source === "live" ? t.live : t.sample}</p>}
    </motion.div>
  );

  return (
    <div className="flex h-full flex-col">
      <p className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm text-muted"><Mark className="size-5" />{t.about(f.text(brief.campaign))}</p>
      <div ref={log} role="log" aria-label={t.ask} tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {bubble({ role: "assistant", text: t.first(name) }, "first")}
        {turns.map(bubble)}
        {busy && <div role="status" className="flex w-16 justify-center gap-1.5 rounded-2xl rounded-es-md bg-raised px-4 py-4"><span className="sr-only">{t.thinking}</span>{[0, 1, 2].map((i) => <motion.span key={i} aria-hidden className="size-1.5 rounded-full bg-muted" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.12 }} />)}</div>}
        {failed && <div role="alert"><Status tone="bad">{t.error}</Status></div>}
        {!turns.length && (
          <ul className="flex flex-col items-start gap-2 pt-2">
            {t.ideas.map((q) => <li key={q}><button type="button" onClick={() => void send(q)} className="min-h-11 rounded-full border border-field px-4 text-start text-[15px] transition hover:border-ink hover:bg-raised">{q}</button></li>)}
          </ul>
        )}
      </div>
      <form className="border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
        <div className="flex gap-2">
          <label htmlFor={id} className="sr-only">{t.ask}</label>
          <input id={id} dir="auto" className="field" value={draft} maxLength={LIMITS.message} placeholder={t.ask} autoComplete="off" onChange={(e) => setDraft(e.target.value)} />
          <button type="submit" aria-label={t.send} disabled={!draft.trim() || busy} className="grid size-[46px] shrink-0 place-items-center rounded-[10px] bg-accent text-accent-ink transition active:scale-95 disabled:opacity-50"><SendHorizontal size={19} aria-hidden className="rtl:-scale-x-100" /></button>
        </div>
        <p className="mt-2 text-[13px] text-muted">{t.careful}</p>
      </form>
    </div>
  );
}
