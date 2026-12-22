import type { Metadata } from "next";
import { DemoPage } from "@/components/demo/demo-page";
import { demoText } from "@/i18n/messages/demo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: demoText[(await params).locale === "ar" ? "ar" : "en"].title };
}

export default function Page() {
  return <DemoPage />;
}
