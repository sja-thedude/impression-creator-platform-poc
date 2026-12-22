import type { Metadata } from "next";
import type { Messages } from "@/i18n/define";

/** Localised page titles for prerendered pages. */
export const titled = <T,>(messages: Messages<T>, read: (m: T) => string) =>
  async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => ({
    title: read(messages[(await params).locale === "ar" ? "ar" : "en"]),
  });
