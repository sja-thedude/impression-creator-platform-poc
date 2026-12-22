"use client";

import clsx from "clsx";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Mark } from "@/components/art/mark";
import { common } from "@/i18n/messages/common";
import { useLocale, useMessages } from "@/i18n";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const t = useMessages(common);
  const locale = useLocale();
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const other = locale === "en" ? "ar" : "en";
  const swapped = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);
  const links = [
    { href: `/${locale}/console`, label: t.nav.console },
    { href: `/${locale}/client`, label: t.nav.client },
    { href: `/${locale}/creator`, label: t.nav.creator },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-bg">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink">
        {t.skip}
      </a>
      <p className="bg-accent px-4 py-1.5 text-center text-[13px] font-semibold leading-snug text-accent-ink sm:text-sm">{t.notice}</p>
      <div className="mx-auto flex max-w-[1240px] items-center gap-2 px-4 py-2 sm:px-6">
        <Link href={`/${locale}`} className="me-auto flex min-h-11 min-w-0 items-center gap-2.5">
          <Mark className="size-8 shrink-0" />
          <span className="font-display text-[14px] font-bold leading-tight tracking-tight sm:text-[15px]">
            {t.appName} <span className="font-medium text-muted">{t.poc}</span>
          </span>
        </Link>
        <nav aria-label={t.nav.main} className="hidden lg:block">
          <ul className="flex gap-1">
            {links.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={clsx("flex min-h-11 items-center rounded-[10px] px-3.5 text-[15px] transition hover:bg-raised", active && "bg-raised font-semibold")}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* A full load on purpose: language and direction are set on the html element. */}
        <a href={swapped} hrefLang={other} lang={other} className="flex min-h-11 shrink-0 items-center rounded-[10px] px-3 text-[15px] font-semibold transition hover:bg-raised">
          {t.switchLang}
        </a>
        <ThemeToggle />
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? t.nav.close : t.nav.menu}
          onClick={() => setOpenOn(open ? null : pathname)}
          className="grid size-11 place-items-center rounded-[10px] hover:bg-raised lg:hidden"
        >
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label={t.nav.main} className="animate-[page-in_.25s_ease-out] border-t border-line px-4 py-3 lg:hidden">
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex min-h-12 items-center rounded-[10px] px-3 text-lg hover:bg-raised">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
