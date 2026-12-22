"use client";

import clsx from "clsx";
import { Clock3 } from "lucide-react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { boardText } from "@/i18n/messages/board";
import { common } from "@/i18n/messages/common";
import { checkPost, STAGES, type Post, type Stage } from "@/lib/board";
import { creatorById } from "@/lib/data/creators";
import type { Brief } from "@/lib/types";

const CHECK_TONE = { clear: "good", fix: "warn", stop: "bad" } as const;

export function PostCard({ post, brief, onMove, onOpen, lifted }: { post: Post; brief: Brief; onMove?: (to: Stage) => void; onOpen?: () => void; lifted?: boolean }) {
  const t = useMessages(boardText);
  const c = useMessages(common);
  const f = useFormat();
  const creator = creatorById(post.creatorId);
  if (!creator) return null;
  const check = checkPost(post, brief);
  const reviewing = STAGES.indexOf(post.stage) >= STAGES.indexOf("review");
  return (
    <article className={clsx("overflow-hidden rounded-xl border bg-surface transition-shadow", lifted ? "rotate-2 border-accent-text shadow-2xl" : "border-line shadow-card hover:border-field")}>
      <Scene niche={creator.niche} className="block h-14 w-full" />
      <div className="px-3 pb-3">
        <Portrait creator={creator} className="-mt-5 size-10 rounded-full border-2 border-surface" />
        <h3 className="mt-1 font-body text-base leading-snug tracking-normal">
          <button type="button" onClick={onOpen} className="min-h-11 w-full text-start underline-offset-4 hover:underline" aria-label={`${t.open}: ${f.text(creator.name)}`}>
            {f.text(creator.name)}
            <span className="block text-sm font-normal text-muted">{c.format[post.format]}</span>
          </button>
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-muted"><Clock3 size={14} aria-hidden /> {t.due(f.day(post.due))}</p>
        <div className="mt-1.5 flex flex-col gap-0.5">
          {check && <Status tone={CHECK_TONE[check.verdict]}>{t.check[check.verdict]}</Status>}
          {reviewing && <Status tone={post.client === "approved" ? "good" : post.client === "changes" ? "bad" : "warn"}>{t.client[post.client]}</Status>}
        </div>
        <label className="mt-2 block">
          <span className="sr-only">{t.moveTo}: {f.text(creator.name)}</span>
          <select className="field py-1.5! text-[15px]!" value={post.stage} onChange={(e) => onMove?.(e.target.value as Stage)}>
            {STAGES.map((s) => <option key={s} value={s}>{t.stage[s]}</option>)}
          </select>
        </label>
      </div>
    </article>
  );
}
