import clsx from "clsx";
import type { ReactNode } from "react";
import type { Issue } from "@/lib/content-check";

const STYLE = {
  stop: "decoration-bad bg-bad/15",
  fix: "decoration-warn bg-warn/15",
  note: "decoration-c2 bg-c2/15",
};

/** The caption with every problem underlined in place. */
export function MarkedText({ text, issues }: { text: string; issues: Issue[] }) {
  const spans = issues.filter((i) => i.span).sort((a, b) => a.span![0] - b.span![0]);
  const parts: ReactNode[] = [];
  let at = 0;
  spans.forEach((issue, i) => {
    const [from, to] = issue.span!;
    if (from < at) return;
    parts.push(text.slice(at, from));
    parts.push(
      <mark key={i} className={clsx("rounded-sm text-inherit underline decoration-[3px] underline-offset-4", STYLE[issue.severity])}>{text.slice(from, to)}</mark>,
    );
    at = to;
  });
  parts.push(text.slice(at));
  return <p dir="auto" className="whitespace-pre-wrap break-words">{parts}</p>;
}
