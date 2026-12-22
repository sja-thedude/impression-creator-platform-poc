"use client";

import { Minus, Plus, X } from "lucide-react";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Text } from "@/lib/types";
import { useFormat } from "@/i18n";
import { Button, Chip } from "./primitives";

export function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      {children(id)}
    </div>
  );
}

export function ChipGroup<T extends string>({ label, options, names, value, onChange, single }: {
  label: string; options: readonly T[]; names: Record<T, string>; value: T[]; onChange: (next: T[]) => void; single?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <Chip key={o} active={on} onClick={() => onChange(single ? [o] : on ? value.filter((v) => v !== o) : [...value, o])}>
              {names[o]}
            </Chip>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Slider({ label, value, min, max, step, onChange, output }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; output: string;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
        <output htmlFor={id} className="num font-display text-lg font-bold">{output}</output>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={output}
        style={{ "--fill": `${Math.min(100, Math.max(0, fill))}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Stepper({ label, value, min, max, onChange, less, more }: {
  label: string; value: number; min: number; max: number; onChange: (n: number) => void; less: string; more: string;
}) {
  const button = "grid size-11 place-items-center rounded-[10px] border border-field transition hover:border-ink hover:bg-raised disabled:opacity-40";
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[15px] font-semibold">{label}</p>
      <div className="flex items-center gap-3">
        <button type="button" className={button} aria-label={less} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={18} aria-hidden /></button>
        <output className="num w-8 text-center font-display text-xl font-bold">{value}</output>
        <button type="button" className={button} aria-label={more} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={18} aria-hidden /></button>
      </div>
    </div>
  );
}

export function ClaimList({ label, items, onChange, add, placeholder, remove }: {
  label: string; items: Text[]; onChange: (next: Text[]) => void; add: string; placeholder: string; remove: string;
}) {
  const { text } = useFormat();
  const [draft, setDraft] = useState("");
  const commit = () => {
    const value = draft.trim();
    if (!value || items.length >= 6) return;
    onChange([...items, value]);
    setDraft("");
  };
  return (
    <Field label={label}>
      {(id) => (
        <>
          <div className="flex gap-2">
            <input
              id={id} className="field" value={draft} maxLength={90} placeholder={placeholder}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); commit(); } }}
            />
            <Button onClick={commit} disabled={!draft.trim() || items.length >= 6}>{add}</Button>
          </div>
          <ul className="mt-2">
            <AnimatePresence initial={false}>
              {items.map((item, i) => (
                <motion.li
                  key={text(item)} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-between gap-2 overflow-hidden border-b border-line"
                >
                  <span className="py-2">{text(item)}</span>
                  <button type="button" aria-label={`${remove}: ${text(item)}`} onClick={() => onChange(items.filter((_, j) => j !== i))} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink">
                    <X size={17} aria-hidden />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </>
      )}
    </Field>
  );
}
