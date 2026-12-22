"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { clientText } from "@/i18n/messages/client";
import { axisTicks, type Point } from "@/lib/report";

const H = 260;
const EDGE = { top: 14, bottom: 30, end: 14 };

export function TimelineChart({ points, still }: { points: Point[]; still?: boolean }) {
  const t = useMessages(clientText);
  const f = useFormat();
  const rtl = useLocale() === "ar";
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  // Arabic writes "thousand" as a word, so its axis needs more room.
  const PAD = { ...EDGE, start: rtl ? 66 : 48 };
  const ticks = axisTicks(Math.max(...points.map((p) => Math.max(p.planned, p.delivered ?? 0))));
  const top = ticks.at(-1)!;
  const inner = w - PAD.start - PAD.end;
  const step = inner / (points.length - 1);
  // Time runs from the reading side: left to right in English, right to left in Arabic.
  const x = (i: number) => { const v = PAD.start + i * step; return rtl ? w - v : v; };
  const y = (v: number) => PAD.top + (1 - v / top) * (H - PAD.top - PAD.bottom);
  const path = (read: (p: Point) => number | null) =>
    points.flatMap((p, i) => { const v = read(p); return v === null ? [] : [`${x(i).toFixed(1)},${y(v).toFixed(1)}`]; }).map((p, i) => `${i ? "L" : "M"}${p}`).join("");
  const last = points.reduce((n, p, i) => (p.delivered !== null ? i : n), -1);
  const delivered = path((p) => p.delivered);
  const every = Math.max(1, Math.ceil(points.length / (w < 480 ? 4 : 6)));
  const now = at === null ? null : points[at];

  const point = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    const v = rtl ? r.right - clientX : clientX - r.left;
    setAt(Math.min(points.length - 1, Math.max(0, Math.round((v - PAD.start) / step))));
  };
  const keys = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    setAt((i) => Math.min(points.length - 1, Math.max(0, (i ?? Math.max(0, last)) + (rtl ? -dir : dir))));
  };

  return (
    <div>
      <div className="mb-2 flex gap-5 text-sm text-muted">
        <span className="flex items-center gap-2"><svg width="18" height="4" aria-hidden><path d="M0 2h18" stroke="var(--c1)" strokeWidth="3" /></svg>{t.delivered}</span>
        <span className="flex items-center gap-2"><svg width="18" height="4" aria-hidden><path d="M0 2h18" stroke="var(--c2)" strokeWidth="3" /></svg>{t.planned}</span>
      </div>
      <div
        ref={box} className="relative touch-pan-y" role={still ? undefined : "group"} aria-label={still ? undefined : t.timelineAlt} tabIndex={still ? undefined : 0}
        onPointerMove={still ? undefined : (e) => point(e.clientX)} onPointerDown={still ? undefined : (e) => point(e.clientX)}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={still ? undefined : keys}
      >
        <svg viewBox={`0 0 ${w} ${H}`} className="block w-full" aria-hidden="true" fontSize="13" fontFamily="var(--font-body)">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={x(0)} x2={x(points.length - 1)} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={rtl ? w - PAD.start + 8 : PAD.start - 8} y={y(v) + 4} textAnchor="end" fill="var(--muted)">{f.compact(v)}</text>
            </g>
          ))}
          {points.map((p, i) => i % every === 0 && i <= points.length - 1 - every / 2 && <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle" fill="var(--muted)">{f.day(p.date)}</text>)}
          <path d={path((p) => p.planned)} fill="none" stroke="var(--c2)" strokeWidth="2" strokeLinejoin="round" />
          {last >= 0 && <path d={`${delivered}L${x(last)},${y(0)}L${x(0)},${y(0)}Z`} fill="var(--c1)" opacity=".1" />}
          <motion.path key={rtl ? "rtl" : "ltr"} d={delivered} fill="none" stroke="var(--c1)" strokeWidth="2.5" strokeLinejoin="round" initial={still ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1 }} />
          {last >= 0 && <circle cx={x(last)} cy={y(points[last].delivered!)} r="5" fill="var(--c1)" stroke="var(--surface)" strokeWidth="2" />}
          {now && at !== null && (
            <g>
              <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--field)" />
              <circle cx={x(at)} cy={y(now.planned)} r="5" fill="var(--c2)" stroke="var(--surface)" strokeWidth="2" />
              {now.delivered !== null && <circle cx={x(at)} cy={y(now.delivered)} r="5" fill="var(--c1)" stroke="var(--surface)" strokeWidth="2" />}
            </g>
          )}
        </svg>
        {now && at !== null && (
          <div role="status" className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-xl border border-line bg-surface p-3 text-sm shadow-card" style={{ left: Math.min(w - 156, Math.max(0, x(at) > w / 2 ? x(at) - 160 : x(at) + 14)) }}>
            <p className="text-muted">{f.day(now.date)}</p>
            {now.delivered !== null && <p className="mt-1 flex items-center gap-2"><span className="h-0.5 w-3 bg-c1" /><strong>{f.compact(now.delivered)}</strong> {t.delivered}</p>}
            <p className="mt-0.5 flex items-center gap-2"><span className="h-0.5 w-3 bg-c2" /><strong>{f.compact(now.planned)}</strong> {t.planned}</p>
          </div>
        )}
      </div>
    </div>
  );
}
