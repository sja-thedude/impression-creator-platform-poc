"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { pick } from "@/lib/text";
import type { Locale, Text } from "@/lib/types";
import type { Messages } from "./define";

const LocaleContext = createContext<Locale>("en");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);

export function useMessages<T>(messages: Messages<T>): T {
  return messages[useLocale()];
}

/** Locale-aware formatting. Arabic keeps Latin digits so figures line up across both versions. */
export function useFormat() {
  const locale = useLocale();
  return useMemo(() => {
    const tag = locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB";
    const compact = new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 1 });
    const whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
    const pct = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 1 });
    const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", timeZone: "UTC" });
    const full = new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const money = (n: number) => (locale === "ar" ? `${whole.format(n)} درهم` : `AED ${whole.format(n)}`);
    return {
      compact: (n: number) => compact.format(n),
      whole: (n: number) => whole.format(n),
      percent: (n: number) => pct.format(n),
      money,
      day: (iso: string) => day.format(new Date(iso)),
      date: (iso: string) => full.format(new Date(iso)),
      text: (t: Text) => pick(t, locale),
    };
  }, [locale]);
}
