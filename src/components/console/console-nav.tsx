"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { FileText, KanbanSquare, Orbit, Plus, RotateCcw, ScanSearch, SlidersHorizontal, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { SampleTag } from "@/components/ui/primitives";
import { useFormat, useLocale, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { consoleText } from "@/i18n/messages/console";
import { useWorkspace } from "@/store/workspace";

export const CONSOLE_PAGES = [
  { key: "brief", path: "", icon: FileText },
  { key: "matches", path: "/matches", icon: UsersRound },
  { key: "constellation", path: "/constellation", icon: Orbit },
  { key: "checker", path: "/checker", icon: ScanSearch },
  { key: "budget", path: "/budget", icon: SlidersHorizontal },
  { key: "board", path: "/war-room", icon: KanbanSquare },
] as const;

export function ConsoleNav() {
  const t = useMessages(consoleText);
  const c = useMessages(common);
  const locale = useLocale();
  const f = useFormat();
  const pathname = usePathname();
  const router = useRouter();
  const { briefs, activeBriefId, selectBrief, addBrief, resetAll } = useWorkspace();
  const root = `/${locale}/console`;
  const current = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    // Bring the current tab into view on narrow screens without moving the page.
    const link = current.current;
    const strip = link?.closest("ul");
    if (link && strip) strip.scrollTo({ left: link.offsetLeft - strip.clientWidth / 2 + link.offsetWidth / 2 });
  }, [pathname]);

  return (
    <aside className="no-print min-w-0 lg:sticky lg:top-32 lg:self-start">
      <div className="flex flex-wrap items-end gap-3 lg:block">
        <label className="block min-w-0 flex-1 text-sm font-semibold">
          <span className="mb-1.5 flex items-center justify-between gap-2">{t.working} <span className="font-normal lg:hidden"><SampleTag>{c.sample}</SampleTag></span></span>
          <select className="field truncate" value={activeBriefId} onChange={(e) => selectBrief(e.target.value)}>
            {briefs.map((b) => <option key={b.id} value={b.id}>{f.text(b.campaign) || t.untitled}</option>)}
          </select>
        </label>
        <button
          type="button"
          onClick={() => { addBrief(); router.push(root); }}
          className="flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-[15px] font-semibold hover:bg-raised lg:mt-2 lg:w-full"
        >
          <Plus size={18} aria-hidden /> {t.newBrief}
        </button>
      </div>
      <nav aria-label={t.nav.label} className="-mx-4 mt-4 border-y border-line sm:-mx-6 lg:mx-0 lg:border-b-0 lg:pt-4">
        <ul className="relative flex gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6 lg:flex-col lg:overflow-visible lg:p-0">
          {CONSOLE_PAGES.map(({ key, path, icon: Icon }) => {
            const active = pathname === root + path;
            return (
              <li key={key} className="shrink-0">
                <Link
                  ref={active ? current : undefined}
                  href={root + path}
                  aria-current={active ? "page" : undefined}
                  className={clsx("relative flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-[15px] transition-colors", active ? "font-semibold" : "text-muted hover:text-ink")}
                >
                  {active && <motion.span layoutId="console-tab" className="absolute inset-0 rounded-[10px] bg-raised" />}
                  <Icon size={18} aria-hidden className={clsx("relative", active && "text-accent-text")} />
                  <span className="relative whitespace-nowrap">{t.nav[key]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-4 hidden lg:block">
        <SampleTag>{c.sample}</SampleTag>
        <button
          type="button"
          onClick={() => { if (window.confirm(t.resetAsk)) resetAll(); }}
          className="mt-2 flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
        >
          <RotateCcw size={15} aria-hidden /> {t.reset}
        </button>
      </div>
    </aside>
  );
}
