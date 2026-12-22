import type { Metadata } from "next";
import "./globals.css";
import { Mark } from "@/components/art/mark";
import { themeScript } from "@/components/shell/theme-toggle.script";
import { common } from "@/i18n/messages/common";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

/** Rendered for any address that does not exist, so it speaks both languages. */
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="grid min-h-screen place-items-center p-6 text-center">
        <main className="max-w-lg">
          <Mark className="mx-auto size-24" />
          {(["en", "ar"] as const).map((locale) => {
            const t = common[locale];
            return (
              <section key={locale} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="mt-8">
                <h1 className="text-3xl">{t.notFound.title}</h1>
                <p className="mt-2 text-muted">{t.notFound.body}</p>
                <a href={`/${locale}`} className="mt-4 inline-flex min-h-11 items-center rounded-[10px] bg-accent px-5 font-semibold text-accent-ink">{t.notFound.home}</a>
              </section>
            );
          })}
          <p className="mt-10 text-sm text-muted">{common.en.notice}</p>
        </main>
      </body>
    </html>
  );
}
