"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/** Counts to a new value. Screen readers get the final figure only. */
export function AnimatedNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    const show = (v: number) => { from.current = v; if (el.current) el.current.textContent = format(v); };
    if (reduced) return show(value);
    const controls = animate(from.current, value, { duration: 0.5, ease: "easeOut", onUpdate: show });
    return () => controls.stop();
  }, [value, format, reduced]);
  return (
    <span className={className}>
      <span className="sr-only">{format(value)}</span>
      <span ref={el} aria-hidden="true">{format(value)}</span>
    </span>
  );
}
