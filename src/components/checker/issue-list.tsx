"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Status } from "@/components/ui/primitives";
import { useMessages } from "@/i18n";
import { checkerText } from "@/i18n/messages/checker";
import type { Issue } from "@/lib/content-check";

const TONE = { stop: "bad", fix: "warn", note: "warn" } as const;

export function IssueList({ issues }: { issues: Issue[] }) {
  const t = useMessages(checkerText);
  return (
    <ul>
      <AnimatePresence initial={false} mode="popLayout">
        {issues.map((issue) => (
          <motion.li
            key={`${issue.code}-${issue.quote ?? ""}`} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="border-b border-line py-4 last:border-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-body text-base tracking-normal">{t.issue[issue.code].title}</h3>
              <Status tone={TONE[issue.severity]}>{t.severity[issue.severity]}</Status>
            </div>
            {issue.quote && <p className="mt-1"><q dir="auto" className="font-semibold">{issue.quote}</q></p>}
            <p className="mt-1 text-[15px] text-muted">{t.issue[issue.code].why}</p>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
