"use client";

import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { homeText } from "@/i18n/messages/home";
import { CREATORS } from "@/lib/data/creators";
import { facing, place, SHAPES, yawFor } from "@/lib/hero-shapes";

const PITCH = { min: -0.35, max: 0.45 };

/** A ring of constellations you can turn by dragging, with the arrow keys or with buttons. */
export function HeroSky({ children }: { children: ReactNode }) {
  const t = useMessages(homeText);
  const c = useMessages(common);
  const rtl = useLocale() === "ar";
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef({ yaw: 0.5, pitch: 0.08, vx: 0, to: 0 as number | null, idle: 0 });
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const wake = useRef<() => void>(() => {});
  const [front, setFront] = useState(0);

  useEffect(() => {
    const el = stage.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, running = false, visible = true, last = 0, born = 0, shown = 0;
    let w = 0, h = 0;
    const dust = Array.from({ length: 170 }, (_, i) => ({ x: (i * 0.61803) % 1, y: (i * 0.75487) % 1, r: 0.35 + ((i * 7) % 10) / 9 }));

    // One glow, drawn once and reused: much cheaper than a gradient per star.
    const glow = document.createElement("canvas");
    glow.width = glow.height = 96;
    const g = glow.getContext("2d")!;
    const halo = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    halo.addColorStop(0, "rgba(255,255,255,1)"); halo.addColorStop(0.09, "rgba(255,120,185,.95)"); halo.addColorStop(0.3, "rgba(224,0,123,.34)"); halo.addColorStop(1, "rgba(224,0,123,0)");
    g.fillStyle = halo; g.fillRect(0, 0, 96, 96);

    const measure = () => {
      w = el.clientWidth; h = el.clientHeight;
      const dpr = Math.min(2, devicePixelRatio);
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const { yaw, pitch } = view.current;
      const wide = w >= 1024;
      const cx = wide ? (rtl ? w * 0.29 : w * 0.71) : w / 2;
      const cy = wide ? h * 0.5 : h - Math.min(h * 0.24, 200);
      const size = wide ? Math.min(w * 0.255, h * 0.47) : Math.min(w * 0.44, 210);
      const grown = calm.matches ? 1 : Math.min(1, (now - born) / 1500);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#f6f2f3";
      for (const s of dust) {
        const x = (((s.x + yaw * 0.035 * s.r) % 1) + 1) % 1;
        ctx.globalAlpha = 0.1 + s.r * 0.22;
        ctx.beginPath(); ctx.arc(x * w, s.y * h, s.r, 0, 7); ctx.fill();
      }
      const order = SHAPES.map((shape, i) => ({ shape, i, depth: place(i, [0, 0, 0], yaw, pitch).depth })).sort((a, b) => a.depth - b.depth);
      for (const { shape, i, depth } of order) {
        const near = Math.max(0, (depth + 1) / 2) ** 2.2;
        const pts = shape.points.map((p) => { const q = place(i, p, yaw, pitch); return { x: cx + q.x * size, y: cy + q.y * size, s: q.scale }; });
        const lit = i === facing(yaw);
        ctx.strokeStyle = lit ? "#ff5ba4" : "#cdbfc5"; ctx.lineWidth = lit ? 1.5 : 1; ctx.globalAlpha = 0.09 + near * 0.72;
        const upTo = grown * shape.lines.length;
        ctx.beginPath();
        shape.lines.forEach(([a, b], n) => {
          const part = Math.min(1, Math.max(0, upTo - n));
          if (!part) return;
          ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[a].x + (pts[b].x - pts[a].x) * part, pts[a].y + (pts[b].y - pts[a].y) * part);
        });
        ctx.stroke();
        pts.forEach((p, n) => {
          const bright = shape.bright.includes(n);
          ctx.globalAlpha = 0.16 + near * 0.84;
          if (bright) {
            const pulse = calm.matches ? 1 : 1 + 0.14 * Math.sin(now / 700 + n * 2 + i);
            const r = 46 * p.s * pulse * (0.45 + near * 0.6);
            ctx.drawImage(glow, p.x - r / 2, p.y - r / 2, r, r);
          } else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.3 * p.s, 0, 7); ctx.fill(); }
        });
      }
      ctx.globalAlpha = 1;
      const f = facing(yaw);
      if (f !== shown) { shown = f; setFront(f); }
    };

    const tick = (now: number) => {
      const v = view.current;
      const dt = Math.min(50, now - (last || now)) / 16.7;
      last = now; born ||= now;
      if (v.to !== null) {
        const d = v.to - v.yaw;
        v.yaw += d * (calm.matches ? 1 : 1 - 0.93 ** dt);
        if (Math.abs(d) < 0.003) { v.yaw = v.to; v.to = null; v.idle = now; }
      } else if (!drag.current) {
        v.yaw += v.vx * dt; v.vx *= 0.955 ** dt;
        if (Math.abs(v.vx) < 0.0006) {
          v.vx = 0;
          // Settle on the nearest shape, then drift to the next after a rest.
          const nearest = Math.round(v.yaw / yawFor(1)) * yawFor(1);
          if (Math.abs(nearest - v.yaw) > 0.004) v.to = nearest;
          else if (!calm.matches && now - v.idle > 5200) v.to = nearest + yawFor(1);
        } else v.idle = now;
      }
      draw(now);
      const busy = !calm.matches || drag.current || v.to !== null || v.vx !== 0;
      if (visible && busy) frame = requestAnimationFrame(tick); else { running = false; last = 0; }
    };
    const start = () => { if (!running && visible) { running = true; frame = requestAnimationFrame(tick); } };
    wake.current = start;
    const resize = new ResizeObserver(() => { measure(); draw(performance.now()); });
    resize.observe(el);
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    watch.observe(el);
    measure(); start();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect(); };
  }, [rtl]);

  const turn = (steps: number) => {
    const v = view.current;
    v.vx = 0;
    v.to = (Math.round((v.to ?? v.yaw) / yawFor(1)) + steps) * yawFor(1);
    wake.current();
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || (e.target as Element).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    view.current.to = null; view.current.vx = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake.current();
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const v = view.current;
    const dx = ((e.clientX - d.x) / Math.max(320, Math.min(900, innerWidth))) * 3;
    v.yaw += dx; v.vx = dx * 0.55 + v.vx * 0.45;
    if (e.pointerType === "mouse") v.pitch = Math.min(PITCH.max, Math.max(PITCH.min, v.pitch + (e.clientY - d.y) * 0.0018));
    d.x = e.clientX; d.y = e.clientY;
  };
  const up = () => { drag.current = null; };
  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (dir) { e.preventDefault(); turn(rtl ? -dir : dir); }
  };
  const niche = SHAPES[front].niche;

  return (
    <section className="night relative overflow-hidden bg-[radial-gradient(90%_80%_at_85%_100%,#3a0522_0%,transparent_60%),radial-gradient(60%_60%_at_10%_0%,#1f171b_0%,transparent_70%)] rtl:bg-[radial-gradient(90%_80%_at_15%_100%,#3a0522_0%,transparent_60%),radial-gradient(60%_60%_at_90%_0%,#1f171b_0%,transparent_70%)]">
      <div
        ref={stage} role="group" aria-roledescription="3D" aria-label={t.sky} tabIndex={0} data-hero
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
        className="relative flex min-h-[max(800px,calc(100svh-6.5rem))] cursor-grab touch-pan-y select-none flex-col outline-offset-[-6px] active:cursor-grabbing lg:min-h-[clamp(620px,calc(100svh-6.5rem),900px)]"
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        <div className="relative mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 pt-14 sm:px-6 lg:justify-center lg:pt-0">{children}</div>
        <div className="relative mx-auto flex w-full max-w-[1240px] items-center justify-center gap-2 px-4 pb-6 sm:px-6 lg:justify-end">
          <p className="me-auto hidden items-center gap-2 text-[15px] text-muted lg:flex"><MoveHorizontal size={18} aria-hidden /> {t.drag}</p>
          <button type="button" aria-label={t.prev} onClick={() => turn(-1)} className="grid size-11 place-items-center rounded-full border border-field transition hover:border-ink hover:bg-raised"><ChevronLeft size={20} aria-hidden className="rtl:-scale-x-100" /></button>
          <p aria-live="polite" className="min-w-44 text-center leading-snug"><span className="block font-semibold">{c.niche[niche]}</span><span className="text-sm text-muted">{t.count(CREATORS.filter((x) => x.niche === niche).length)}</span></p>
          <button type="button" aria-label={t.next} onClick={() => turn(1)} className="grid size-11 place-items-center rounded-full border border-field transition hover:border-ink hover:bg-raised"><ChevronRight size={20} aria-hidden className="rtl:-scale-x-100" /></button>
        </div>
      </div>
    </section>
  );
}
