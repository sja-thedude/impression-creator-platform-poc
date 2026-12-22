"use client";

import Link from "next/link";
import { Mark } from "@/components/art/mark";
import { useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { REPO_URL } from "@/lib/site";

export function Footer() {
  const t = useMessages(common);
  const locale = useLocale();
  const link = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";
  return (
    <footer className="no-print mt-24 border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr]">
        <div className="max-w-xl">
          <Mark className="size-10" />
          <p className="mt-4 text-lg font-semibold">{t.notice}</p>
          <p className="mt-3 text-muted">{t.footer.about}</p>
          <p className="mt-2 text-muted">{t.footer.made}</p>
        </div>
        <nav aria-label={t.footer.explore}>
          <h2 className="text-base">{t.footer.explore}</h2>
          <ul className="mt-2">
            <li><Link className={link} href={`/${locale}/console`}>{t.nav.console}</Link></li>
            <li><Link className={link} href={`/${locale}/client`}>{t.nav.client}</Link></li>
            <li><Link className={link} href={`/${locale}/creator`}>{t.nav.creator}</Link></li>
            <li><Link className={link} href={`/${locale}/demo`}>{t.footer.demo}</Link></li>
            <li><a className={link} href={REPO_URL}>{t.footer.source}</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
