"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkle } from "lucide-react";
import { useId, useState } from "react";
import { Button, Status } from "@/components/ui/primitives";
import { useLocale, useMessages } from "@/i18n";
import { briefText } from "@/i18n/messages/console";
import { AiError, askAi } from "@/lib/ai/client";
import { LIMITS } from "@/lib/ai/limits";
import type { Brief } from "@/lib/types";

type State = { kind: "idle" } | { kind: "working" } | { kind: "error"; code: string } | { kind: "done"; source: "live" | "sample"; before: Brief };

export function AiDraft({ brief, onApply }: { brief: Brief; onApply: (patch: Partial<Brief>) => void }) {
  const t = useMessages(briefText).ai;
  const locale = useLocale();
  const id = useId();
  const [idea, setIdea] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const working = state.kind === "working";

  async function draft() {
    if (idea.trim().length < 10) return setState({ kind: "error", code: "too_short" });
    setState({ kind: "working" });
    try {
      const reply = await askAi<"brief">({ task: "brief", locale, idea: idea.trim() });
      onApply(reply.data);
      setState({ kind: "done", source: reply.source, before: brief });
    } catch (error) {
      setState({ kind: "error", code: error instanceof AiError ? error.code : "network" });
    }
  }

  return (
    <section className="night relative overflow-hidden rounded-card border border-line p-5 sm:p-7">
      <svg viewBox="0 0 260 160" className="pointer-events-none absolute bottom-1 end-5 hidden h-24 text-star opacity-80 sm:block rtl:-scale-x-100" aria-hidden="true">
        <path d="M20 90 70 40l60 24 44-40 60 50-34 56-70-66" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".6" />
        <g fill="currentColor"><circle cx="20" cy="90" r="2" /><circle cx="70" cy="40" r="3" /><circle cx="130" cy="64" r="2" /><circle cx="234" cy="74" r="2" /><circle cx="200" cy="130" r="2.5" /></g>
        <circle cx="174" cy="24" r="5" fill="var(--accent)" />
      </svg>
      <div className="relative">
        <h2 className="text-2xl">{t.title}</h2>
        <p id={`${id}-hint`} className="mt-1.5 text-muted">{t.hint}</p>
        <label htmlFor={id} className="sr-only">{t.label}</label>
        <textarea
          id={id} rows={3} value={idea} maxLength={LIMITS.idea} placeholder={t.placeholder} aria-describedby={`${id}-hint`} aria-invalid={state.kind === "error"}
          onChange={(e) => setIdea(e.target.value)}
          className="field mt-4 resize-y"
        />
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Button variant="primary" onClick={draft} disabled={working}><Sparkle size={17} aria-hidden className={working ? "animate-spin" : ""} /> {working ? t.working : t.go}</Button>
          <span dir="ltr" className="num text-sm text-muted">{idea.length} / {LIMITS.idea}</span>
        </div>
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {working && <motion.div key="w" exit={{ opacity: 0 }} className="mt-4 space-y-2"><div className="skeleton h-3 w-3/4" /><div className="skeleton h-3 w-1/2" /></motion.div>}
            {state.kind === "error" && <Status key="e" tone="bad" className="mt-4">{t.errors[state.code] ?? t.errors.network}</Status>}
            {state.kind === "done" && (
              <motion.div key="d" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex flex-wrap items-center gap-3">
                <Status tone={state.source === "live" ? "good" : "warn"}>{state.source === "live" ? t.live : t.sample}</Status>
                <Button variant="quiet" onClick={() => { onApply(state.before); setState({ kind: "idle" }); }}>{t.undo}</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
