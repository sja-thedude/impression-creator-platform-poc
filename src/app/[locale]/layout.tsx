import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { Footer } from "@/components/shell/footer";
import { Header } from "@/components/shell/header";
import { MotionProvider } from "@/components/shell/motion-provider";
import { themeScript } from "@/components/shell/theme-toggle.script";
import { LocaleProvider } from "@/i18n";
import { isLocale, LOCALES } from "@/i18n/define";
import { SITE_URL } from "@/lib/site";
import { HydrateWorkspace } from "@/store/hydrate";

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

const copy = {
  en: { title: "The Impression Creator Platform (Proof of Concept)", description: "Proof of concept by SJA. Not affiliated with or endorsed by The Impression. Plan, match, check and report creator campaigns with sample data." },
  ar: { title: "منصة صنّاع المحتوى The Impression (نموذج أولي)", description: "نموذج أولي من إعداد SJA. غير تابع لشركة The Impression ولا معتمد منها. خطّط لحملات صنّاع المحتوى وراجعها ببيانات تجريبية." },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = copy[locale === "ar" ? "ar" : "en"];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${title}` },
    description,
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
    openGraph: { title, description, type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f5f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0708" },
  ],
};

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript><style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style></noscript>
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <MotionProvider>
            <HydrateWorkspace />
            <Header />
            <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">{children}</main>
            <Footer />
          </MotionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
