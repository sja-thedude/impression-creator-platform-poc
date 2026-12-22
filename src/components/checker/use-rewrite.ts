"use client";

import { useState } from "react";
import { useLocale } from "@/i18n";
import { askAi } from "@/lib/ai/client";
import { briefContext } from "@/lib/brief-context";
import type { Brief } from "@/lib/types";

type State = { kind: "idle" | "working" | "error" } | { kind: "done"; source: "live" | "sample"; caption: string };

export function useRewrite(brief: Brief) {
  const locale = useLocale();
  const [state, setState] = useState<State>({ kind: "idle" });
  const run = async (caption: string) => {
    setState({ kind: "working" });
    try {
      // Match the brief's language to the caption, not to the interface.
      const written = /[\u0600-\u06ff]/.test(caption) ? "ar" : "en";
      const reply = await askAi<"rewrite">({ task: "rewrite", locale, caption, brief: briefContext(brief, written) });
      setState({ kind: "done", source: reply.source, caption: reply.data.caption });
    } catch {
      setState({ kind: "error" });
    }
  };
  return { state, run, clear: () => setState({ kind: "idle" }) };
}
