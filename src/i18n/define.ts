import type { Locale } from "@/lib/types";

export type Messages<T> = { en: T; ar: T };

/** English sets the shape. Arabic must match it or the build fails. */
export const defineMessages = <T,>(messages: { en: T; ar: NoInfer<T> }): Messages<T> => messages;

export const LOCALES: Locale[] = ["en", "ar"];
export const isLocale = (value: string): value is Locale => value === "en" || value === "ar";
