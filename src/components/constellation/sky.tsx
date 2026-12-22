"use client";

import clsx from "clsx";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { Portrait } from "@/components/art/portrait";
import { useFormat, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { constellationText } from "@/i18n/messages/constellation";
import type { Match } from "@/lib/matching";
import { layOut, project, radiusFor, sectorsFor } from "@/lib/orbit";
import { NICHES } from "@/lib/types";

const TILT = { min: 0.28, max: 1.25 };
const RINGS = [90, 75, 60, 45];
const SEGMENTS = 72;
const START_TILT = 0.8;

export function Sky({ matches, shortlist, selected, onSelect, title }: {
  matches: Match[]; shortlist: string[]; selected: string; onSelect: (id: string) => void; title: string;
}) {
  const t = useMessages(constellationText);
  const c = useMessages(common);
  const f = useFormat();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const view = useRef({ yaw: -0.5, tilt: START_TILT, vYaw: 0, vTilt: 0, toYaw: null as number | null, toTilt: null as number | null });
  const drag = useRef<{ x: number; y: number; moved: number; id: number } | null>(null);
  const redraw = useRef<() => void>(() => {});
  const stars = useMemo(() => layOut(matches), [matches]);
  const sectors = useMemo(() => sectorsFor(matches), [matches]);

  useEffect(() => {
    const el = stage.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let running = false;
    let visible = true;
    let settled = view.current.tilt !== START_TILT;
    let w = 0, h = 0, size = 0, line = "", accent = "", dim = "";

    // A fixed scatter of background stars that drifts slightly as the disc turns.
    const dust = Array.from({ length: 130 }, (_, i) => ({ x: (i * 0.61803) % 1, y: (i * 0.75487) % 1, r: 0.4 + ((i * 7) % 10) / 9 }));

    const measure = () => {
      w = el.clientWidth; h = el.clientHeight;
      size = Math.min(w * 0.43, h * 0.62);
      // Phones are narrow, so start from higher up and use the height instead.
      if (!settled) { view.current.tilt = w < 560 ? 1.08 : 0.82; settled = true; }
      const dpr = Math.min(2, devicePixelRatio);
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(el);
      line = css.getPropertyValue("--line"); accent = css.getPropertyValue("--accent"); dim = css.getPropertyValue("--star");
    };

    const draw = () => {
      const { yaw, tilt } = view.current;
      const cx = w / 2, cy = h * 0.5;
      // Nearer stars drop lowest, so shrink the disc as it tips towards the viewer.
      const fit = Math.min(size, (h / 2 - 42) / (Math.sin(tilt) * (1 + 0.42 * Math.cos(tilt) + 0.08)));
      const at = (angle: number, radius: number, lift = 0) => {
        const p = project({ angle, radius, lift }, yaw, tilt);
        return { x: cx + p.x * fit, y: cy + p.y * fit, s: p.scale, d: p.depth };
      };
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = dim;
      for (const s of dust) {
        ctx.globalAlpha = 0.12 + s.r * 0.22;
        const x = (((s.x + yaw * 0.03 * s.r) % 1) + 1) % 1;
        ctx.beginPath(); ctx.arc(x * w, s.y * h, s.r, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      for (const score of RINGS) {
        ctx.globalAlpha = 0.95; ctx.beginPath();
        for (let i = 0; i <= SEGMENTS; i++) { const p = at((i / SEGMENTS) * Math.PI * 2, radiusFor(score)); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      sectors.forEach(({ start: a }) => {
        const p = at(a, 0.16), q = at(a, 1.04);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      });

      const placed = stars.map((s) => ({ s, p: at(s.angle, s.radius, s.lift) }));
      const chosen = placed.filter(({ s }) => shortlist.includes(s.id)).sort((a, b) => a.s.angle - b.s.angle);
      ctx.globalAlpha = 1; ctx.strokeStyle = accent; ctx.lineWidth = 1.8; ctx.lineJoin = "round";
      ctx.beginPath();
      chosen.forEach(({ p }, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      if (chosen.length > 2) ctx.closePath();
      ctx.stroke();
      const focus = placed.find(({ s }) => s.id === selected);
      if (focus) {
        ctx.setLineDash([2, 6]); ctx.strokeStyle = dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(focus.p.x, focus.p.y); ctx.stroke(); ctx.setLineDash([]);
      }

      for (const { s, p } of placed) {
        const node = nodes.current.get(s.id);
        if (!node) continue;
        node.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) scale(${(p.s * 0.86).toFixed(3)})`;
        node.style.zIndex = String(s.id === selected ? 300 : 100 + Math.round(p.d * 90));
        node.style.opacity = s.id === selected ? "1" : String((0.62 + (p.d + 1) * 0.19).toFixed(2));
      }
      sectors.forEach(({ start, width }, i) => {
        const label = labels.current[i];
        if (!label) return;
        const p = at(start + width / 2, 1.2);
        const half = label.offsetWidth / 2 + 10;
        const x = Math.min(w - half, Math.max(half, p.x));
        label.style.transform = `translate(${x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`; label.style.opacity = String((0.55 + (p.d + 1) * 0.22).toFixed(2));
      });
    };

    const tick = () => {
      const v = view.current;
      let busy = false;
      if (v.toYaw !== null || v.toTilt !== null) {
        const dy = (v.toYaw ?? v.yaw) - v.yaw, dt = (v.toTilt ?? v.tilt) - v.tilt;
        const step = calm.matches ? 1 : 0.14;
        v.yaw += dy * step; v.tilt += dt * step;
        if (Math.abs(dy) < 0.002 && Math.abs(dt) < 0.002) { v.toYaw = null; v.toTilt = null; } else busy = true;
      } else if (!drag.current && !calm.matches && (Math.abs(v.vYaw) > 0.0002 || Math.abs(v.vTilt) > 0.0002)) {
        v.yaw += v.vYaw; v.tilt = Math.min(TILT.max, Math.max(TILT.min, v.tilt + v.vTilt));
        v.vYaw *= 0.95; v.vTilt *= 0.9; busy = true;
      }
      draw();
      // Sleep when nothing moves, so the page costs nothing at rest.
      if ((busy || drag.current) && visible) frame = requestAnimationFrame(tick); else running = false;
    };
    const wake = () => { if (!running && visible) { running = true; frame = requestAnimationFrame(tick); } };
    redraw.current = wake;

    const resize = new ResizeObserver(() => { measure(); draw(); });
    resize.observe(el);
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    watch.observe(el);
    measure(); draw();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect(); };
  }, [stars, sectors, shortlist, selected]);

  const turn = (yaw: number, tilt = 0) => {
    const v = view.current;
    v.vYaw = 0; v.vTilt = 0;
    v.toYaw = (v.toYaw ?? v.yaw) + yaw;
    v.toTilt = Math.min(TILT.max, Math.max(TILT.min, (v.toTilt ?? v.tilt) + tilt));
    redraw.current();
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
    Object.assign(view.current, { vYaw: 0, vTilt: 0, toYaw: null, toTilt: null });
    redraw.current();
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    // Capture only once it is clearly a drag, so taps still reach the creators.
    if (d.moved > 6 && !stage.current!.hasPointerCapture(e.pointerId)) stage.current!.setPointerCapture(e.pointerId);
    const v = view.current;
    v.vYaw = -dx * 0.0055; v.vTilt = e.pointerType === "touch" ? 0 : dy * 0.004;
    v.yaw += v.vYaw; v.tilt = Math.min(TILT.max, Math.max(TILT.min, v.tilt + v.vTilt));
  };
  const up = () => { drag.current = null; };
  const keys = (e: KeyboardEvent) => {
    const map: Record<string, [number, number]> = { ArrowLeft: [0.35, 0], ArrowRight: [-0.35, 0], ArrowUp: [0, 0.16], ArrowDown: [0, -0.16] };
    const to = map[e.key];
    if (!to) return;
    e.preventDefault();
    turn(...to);
  };

  const control = "grid size-11 place-items-center rounded-[10px] border border-field bg-surface transition hover:border-ink hover:bg-raised";
  return (
    <div className="night overflow-hidden rounded-card border border-line">
      <div
        ref={stage} role="group" aria-label={t.region} dir="ltr"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
        className="relative h-[min(74vh,460px)] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing sm:h-[min(74vh,620px)]"
      >
        <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />
        {NICHES.map((n, i) => (
          <span key={n} ref={(el) => { labels.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 whitespace-nowrap text-[13px] text-muted sm:text-sm">{c.niche[n]}</span>
        ))}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[100] size-5 -translate-1/2">
          <span className="block size-5 rounded-full bg-accent shadow-[0_0_36px_10px_rgb(255_182_39_/_0.35)]" />
          <span dir="auto" className="absolute left-1/2 top-7 hidden w-32 -translate-x-1/2 text-center text-sm font-semibold leading-tight sm:block">{title}</span>
        </div>
        {matches.map(({ creator, score }) => (
          <button
            key={creator.id} type="button"
            ref={(el) => { if (el) nodes.current.set(creator.id, el); else nodes.current.delete(creator.id); }}
            onClick={() => onSelect(creator.id)}
            aria-pressed={creator.id === selected}
            aria-label={`${f.text(creator.name)}, ${score}`}
            className="group absolute left-0 top-0 grid size-12 place-items-center rounded-full"
          >
            <Portrait creator={creator} className={clsx("size-9 rounded-full ring-2 transition-shadow sm:size-12", creator.id === selected ? "ring-4 ring-star" : shortlist.includes(creator.id) ? "ring-accent" : "ring-field group-hover:ring-star")} />
            <span className="num absolute -bottom-2.5 rounded-md bg-bg px-1 text-[13px] font-bold leading-5">{score}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="max-w-xl text-[15px] text-muted">{t.drag} {t.line}</p>
        <div dir="ltr" className="flex gap-2">
          <button type="button" className={control} aria-label={t.left} onClick={() => turn(0.5)}><ChevronLeft size={19} aria-hidden /></button>
          <button type="button" className={control} aria-label={t.right} onClick={() => turn(-0.5)}><ChevronRight size={19} aria-hidden /></button>
          <button type="button" className={control} aria-label={t.tiltUp} onClick={() => turn(0, 0.2)}><ChevronUp size={19} aria-hidden /></button>
          <button type="button" className={control} aria-label={t.tiltDown} onClick={() => turn(0, -0.2)}><ChevronDown size={19} aria-hidden /></button>
        </div>
      </div>
    </div>
  );
}
