"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { IssueList } from "@/components/checker/issue-list";
import { MarkedText } from "@/components/checker/marked-text";
import { Button } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { boardText } from "@/i18n/messages/board";
import { LIMITS } from "@/lib/ai/limits";
import type { Post } from "@/lib/board";
import { checkContent } from "@/lib/content-check";
import { creatorById } from "@/lib/data/creators";
import type { Brief } from "@/lib/types";
import { useWorkspace } from "@/store/workspace";

export function PostDialog({ post, brief, onClose }: { post: Post; brief: Brief; onClose: () => void }) {
  const t = useMessages(boardText);
  const f = useFormat();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const writeCaption = useWorkspace((s) => s.writeCaption);
  const original = f.text(post.caption);
  const [draft, setDraft] = useState(original);
  const creator = creatorById(post.creatorId)!;
  const result = checkContent(draft, brief);

  useEffect(() => { dialog.current?.showModal(); }, []);

  return (
    <dialog
      ref={dialog} aria-labelledby={`${id}-t`} onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
      className="m-auto w-[min(94vw,620px)] rounded-card border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/60 open:animate-[page-in_.25s_ease-out]"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <h2 id={`${id}-t`} className="text-xl">{f.text(creator.name)}</h2>
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()} className="-m-2 grid size-11 place-items-center rounded-lg hover:bg-raised"><X size={20} aria-hidden /></button>
        </div>
        {post.note && <p className="mt-3 rounded-xl bg-raised p-3"><strong>{t.note}:</strong> {f.text(post.note)}</p>}
        <label htmlFor={id} className="mb-1.5 mt-4 block font-semibold">{t.caption}</label>
        <textarea id={id} dir="auto" rows={4} maxLength={LIMITS.caption} value={draft} onChange={(e) => setDraft(e.target.value)} className="field" aria-describedby={`${id}-h`} />
        <p id={`${id}-h`} className="mt-1 text-sm text-muted">{t.captionHint}</p>
        {draft.trim() && <div className="mt-4 rounded-xl border border-line p-4"><MarkedText text={draft} issues={result.issues} /></div>}
        {draft.trim() && <IssueList issues={result.issues} />}
        <Button variant="primary" className="mt-4" disabled={!draft.trim() || draft === original} onClick={() => { writeCaption(post.id, draft.trim()); dialog.current?.close(); }}>{t.save}</Button>
      </div>
    </dialog>
  );
}
