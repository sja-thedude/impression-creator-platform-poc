"use client";

import clsx from "clsx";
import { AlertTriangle, Check, OctagonAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-[15px] font-semibold leading-tight transition duration-200 active:scale-[.98] disabled:opacity-55 disabled:active:scale-100";
const variants = {
  primary: "bg-accent text-accent-ink hover:brightness-110",
  secondary: "border border-field text-ink hover:border-ink hover:bg-raised",
  quiet: "text-ink hover:bg-raised px-3",
};
export type Variant = keyof typeof variants;

export function Button({ variant = "secondary", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={clsx(base, variants[variant], className)} {...rest} />;
}

export function ButtonLink({ variant = "secondary", className, ...rest }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={clsx(base, variants[variant], className)} {...rest} />;
}

export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div className={clsx("rounded-card border border-line bg-surface shadow-card", className)} {...rest} />;
}

export function Chip({ active, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={clsx(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[15px] transition duration-200 active:scale-[.97]",
        active ? "border-accent-text bg-accent/15 font-semibold text-ink" : "border-field text-ink hover:border-ink hover:bg-raised",
        className,
      )}
      {...rest}
    >
      {active && <Check size={15} strokeWidth={3} aria-hidden className="text-accent-text" />}
      {rest.children}
    </button>
  );
}

const tones: Record<"good" | "warn" | "bad", { icon: LucideIcon; cls: string }> = {
  good: { icon: Check, cls: "text-good" },
  warn: { icon: AlertTriangle, cls: "text-warn" },
  bad: { icon: OctagonAlert, cls: "text-bad" },
};

export function Status({ tone, children, className }: { tone: keyof typeof tones; children: ReactNode; className?: string }) {
  const { icon: Icon, cls } = tones[tone];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 text-sm font-semibold", cls, className)}>
      <Icon size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />
      {children}
    </span>
  );
}

export function SampleTag({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-md border border-dashed border-field px-2 py-0.5 text-[13px] text-muted">{children}</span>;
}

export function PageHeading({ title, intro, aside }: { title: string; intro: string; aside?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(1.9rem,4.5vw,2.9rem)]">{title}</h1>
        <p className="mt-3 text-[17px] text-muted">{intro}</p>
      </div>
      {aside}
    </div>
  );
}
