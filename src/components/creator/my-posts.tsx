"use client";

import { ArrowLeft, Check, X } from "lucide-react";
import { useId, useState } from "react";
import { Mark } from "@/components/art/mark";
import { IssueList } from "@/components/checker/issue-list";
import { MarkedText } from "@/components/checker/marked-text";
import { Button, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { checkerText } from "@/i18n/messages/checker";
import { common } from "@/i18n/messages/common";
import { creatorText } from "@/i18n/messages/creator";
import { LIMITS } from "@/lib/ai/limits";
import type { Post } from "@/lib/board";
import { checkContent } from "@/lib/content-check";
import type { Brief, Creator } from "@/lib/types";
import { useWorkspace } from "@/store/workspace";

const canEdit = (p: Post) => p.stage !== "approved" && p.stage !== "published";

function Editor({ post, brief, onClose, onNews }: { post: Post; brief: Brief; onClose: () => void; onNews: (text: string) => void }) {
  const t = useMessages(creatorText);
  const c = useMessages(checkerText);
  const f = useFormat();
  const id = useId();
  const submit = useWorkspace((s) => s.submitPost);
  const [draft, setDraft] = useState(f.text(post.caption));
  const result = checkContent(draft, brief);
  const filled = draft.trim().length > 0;
  const tone = result.verdict === "clear" ? "good" : result.verdict === "fix" ? "warn" : "bad";
  return (
    <div className="p-4">
      <Button variant="quiet" className="-ms-3" onClick={onClose}><ArrowLeft size={17} aria-hidden className="rtl:-scale-x-100" /> {t.back}</Button>
      <h3 className="mt-1 text-xl">{f.text(brief.campaign)}</h3>
      {post.note && <p className="mt-3 rounded-xl bg-raised p-3">{f.text(post.note)}</p>}
      <div className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
        <div><p className="font-semibold">{t.must}</p><ul>{brief.approvedClaims.map((x) => <li key={f.text(x)} className="flex gap-1.5"><Check size={15} aria-hidden className="mt-1 shrink-0 text-good" />{f.text(x)}</li>)}</ul></div>
        <div><p className="font-semibold">{t.avoid}</p><ul>{brief.bannedClaims.map((x) => <li key={f.text(x)} className="flex gap-1.5"><X size={15} aria-hidden className="mt-1 shrink-0 text-bad" />{f.text(x)}</li>)}</ul></div>
      </div>
      <label htmlFor={id} className="mb-1.5 mt-4 block font-semibold">{t.caption}</label>
      <textarea id={id} dir="auto" rows={5} className="field" maxLength={LIMITS.caption} value={draft} placeholder={t.placeholder} onChange={(e) => setDraft(e.target.value)} />
      {filled && (
        <div className="mt-3">
          <div aria-live="polite"><Status tone={tone} className="text-base!">{c.verdict[result.verdict]}</Status></div>
          {result.issues.some((i) => i.span) && <div className="mt-2 rounded-xl border border-line p-3"><MarkedText text={draft} issues={result.issues} /></div>}
          <IssueList issues={result.issues} />
        </div>
      )}
      <Button variant="primary" className="mt-3 w-full" disabled={!filled || result.verdict === "stop"} onClick={() => { submit(post.id, draft.trim()); onNews(t.sent); onClose(); }}>{t.send}</Button>
      {filled && result.verdict === "stop" && <p className="mt-2 text-sm text-muted">{t.blocked}</p>}
    </div>
  );
}

export function MyPosts({ creator, onNews }: { creator: Creator; onNews: (text: string) => void }) {
  const t = useMessages(creatorText);
  const c = useMessages(common);
  const f = useFormat();
  const briefs = useWorkspace((s) => s.briefs);
  const all = useWorkspace((s) => s.posts);
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = all
    .filter((p) => p.creatorId === creator.id)
    .flatMap((post) => { const brief = briefs.find((b) => b.id === post.briefId); return brief ? [{ post, brief }] : []; })
    .sort((a, b) => Number(canEdit(b.post)) - Number(canEdit(a.post)) || a.post.due.localeCompare(b.post.due));
  const open = rows.find((r) => r.post.id === openId);
  if (open) return <Editor key={open.post.id} {...open} onClose={() => setOpenId(null)} onNews={onNews} />;
  if (!rows.length) return <div className="px-6 py-16 text-center"><Mark className="mx-auto size-14 text-muted" /><p className="mt-3">{t.noPosts}</p></div>;

  const status = (p: Post) =>
    p.stage === "published" ? <Status tone="good">{t.status.live}</Status>
      : p.stage === "approved" ? <Status tone="good">{t.status.approved}</Status>
        : p.client === "changes" ? <Status tone="bad">{t.status.changes}</Status>
          : p.stage === "review" ? <Status tone="warn">{t.status.waiting}</Status>
            : <span className="text-sm font-semibold text-accent-text">{t.status.write}</span>;
  return (
    <ul className="space-y-3 p-4">
      {rows.map(({ post, brief }) => (
        <li key={post.id} className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-start justify-between gap-3"><h3 className="text-lg">{f.text(brief.campaign)}</h3><span className="shrink-0">{status(post)}</span></div>
          <p className="text-[15px] text-muted">{c.format[post.format]}{f.text({ en: ", ", ar: "، " })}{t.due(f.day(post.due))}</p>
          {f.text(post.caption) && <p dir="auto" className="mt-2">{f.text(post.caption)}</p>}
          {canEdit(post) && <Button className="mt-3 w-full" onClick={() => setOpenId(post.id)}>{f.text(post.caption) ? t.edit : t.open}</Button>}
        </li>
      ))}
    </ul>
  );
}
