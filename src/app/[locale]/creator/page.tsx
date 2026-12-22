import type { Metadata } from "next";
import { CreatorApp } from "@/components/creator/creator-app";
import { creatorText } from "@/i18n/messages/creator";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale === "ar" ? "ar" : "en";
  return {
    title: creatorText[locale].title,
    manifest: `/creator-${locale}.webmanifest`,
    appleWebApp: { capable: true, title: creatorText[locale].title, statusBarStyle: "black-translucent" },
  };
}

export default function Page() {
  return <CreatorApp />;
}
