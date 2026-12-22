import type { Locale, Text } from "@/lib/types";

export const pick = (text: Text, locale: Locale) => (typeof text === "string" ? text : text[locale]);
