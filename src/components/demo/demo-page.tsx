"use client";

import { useState } from "react";
import { ButtonLink, PageHeading, Status } from "@/components/ui/primitives";
import { useLocale, useMessages } from "@/i18n";
import { demoText } from "@/i18n/messages/demo";

export function DemoPage() {
  const t = useMessages(demoText);
  const locale = useLocale();
  const [failed, setFailed] = useState(false);
  return (
    <div className="mx-auto max-w-[1080px] px-4 pt-10 sm:px-6 sm:pt-14">
      <PageHeading title={t.title} intro={t.intro} />
      <video
        controls playsInline preload="metadata" poster="/demo/poster.webp" aria-label={t.label} src="/api/demo-video"
        onError={() => setFailed(true)} className="aspect-video w-full rounded-card border border-line bg-[#0a0708] shadow-card"
      >
        <track kind="captions" src="/demo/walkthrough.vtt" srcLang="en" label={t.captions} />
      </video>
      {failed && <p role="alert" className="mt-4 flex flex-wrap items-center gap-3"><Status tone="bad">{t.failed}</Status><a className="inline-flex min-h-11 items-center font-semibold underline" href="/demo/walkthrough.mp4">{t.download}</a></p>}
      <p className="mt-4 text-muted">{t.note}</p>
      <h2 className="mt-14 text-3xl">{t.tryIt}</h2>
      <div className="mt-5 flex flex-wrap gap-3"><ButtonLink variant="primary" href={`/${locale}/console`}>{t.start}</ButtonLink><ButtonLink href={`/${locale}/creator`}>{t.creator}</ButtonLink></div>
    </div>
  );
}
