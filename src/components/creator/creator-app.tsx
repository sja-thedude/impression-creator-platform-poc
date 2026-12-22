"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, Inbox, MessageCircle } from "lucide-react";
import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { SampleTag, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";
import { creatorText } from "@/i18n/messages/creator";
import { CREATORS } from "@/lib/data/creators";
import { useWorkspace } from "@/store/workspace";
import { Assistant } from "./assistant";
import { Install } from "./install";
import { MyPosts } from "./my-posts";
import { Offers } from "./offers";

const TABS = [["offers", Inbox], ["posts", Clapperboard], ["help", MessageCircle]] as const;
type Tab = (typeof TABS)[number][0];
const me = CREATORS[0];

const online = {
  subscribe: (notify: () => void) => {
    window.addEventListener("online", notify);
    window.addEventListener("offline", notify);
    return () => { window.removeEventListener("online", notify); window.removeEventListener("offline", notify); };
  },
  read: () => navigator.onLine,
};

export function CreatorApp() {
  const t = useMessages(creatorText);
  const c = useMessages(common);
  const f = useFormat();
  const briefs = useWorkspace((s) => s.briefs);
  const posts = useWorkspace((s) => s.posts);
  const [tab, setTab] = useState<Tab>("offers");
  const [news, setNews] = useState<{ text: string; n: number } | null>(null);
  const isOnline = useSyncExternalStore(online.subscribe, online.read, () => true);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const next = posts.filter((p) => p.creatorId === me.id && p.stage !== "published").sort((a, b) => a.due.localeCompare(b.due))[0];
  const brief = briefs.find((b) => b.id === next?.briefId) ?? briefs[0];
  const say = (text: string) => setNews((x) => ({ text, n: (x?.n ?? 0) + 1 }));

  const keys = (e: KeyboardEvent, i: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const to = (i + (rtl ? -dir : dir) + TABS.length) % TABS.length;
    setTab(TABS[to][0]);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mx-auto grid max-w-[1100px] items-center gap-10 sm:px-6 sm:pt-10 lg:grid-cols-[1fr_420px] lg:gap-16">
      <div className="order-2 px-4 sm:px-0 lg:order-1">
        <h1 className="text-[clamp(2rem,5vw,3.4rem)]">{t.title}</h1>
        <p className="mt-4 max-w-lg text-lg text-muted">{t.intro}</p>
        <div className="mt-6"><Install /></div>
        <div className="mt-8 hidden max-w-lg grid-cols-3 gap-3 lg:grid">
          {(["food", "travel", "beauty"] as const).map((n, i) => <div key={n} className={clsx("overflow-hidden rounded-card", i === 1 && "translate-y-6")}><Scene niche={n} className="aspect-[3/4] w-full" /></div>)}
        </div>
      </div>

      <section aria-label={t.title} className="order-1 flex h-[calc(100svh-7.5rem)] min-h-[520px] flex-col overflow-hidden border-line bg-bg sm:mx-auto sm:h-[clamp(540px,calc(100svh-9.5rem),760px)] sm:w-[420px] sm:rounded-[34px] sm:border-[7px] sm:shadow-card lg:order-2">
        <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
          <Portrait creator={me} className="size-11 rounded-full" />
          <div className="me-auto leading-tight"><h2 className="text-lg">{t.hello(f.text(me.name).split(" ")[0])}</h2><p className="text-[13px] text-muted">{t.signed}</p></div>
          <SampleTag>{c.sample}</SampleTag>
        </div>
        {!isOnline && <p role="status" className="bg-raised px-4 py-2 text-sm font-semibold">{t.offline}</p>}
        <div role="status">
          <AnimatePresence mode="wait">{news && <motion.div key={news.n} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden border-b border-line bg-surface px-4"><Status tone="good" className="py-2.5">{news.text}</Status></motion.div>}</AnimatePresence>
        </div>
        <div id="creator-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={clsx("min-h-0 flex-1", tab === "help" ? "overflow-hidden" : "overflow-y-auto")}>
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className={tab === "help" ? "h-full" : undefined}>
            {tab === "offers" && <Offers creator={me} onNews={say} />}
            {tab === "posts" && <MyPosts creator={me} onNews={say} />}
            {tab === "help" && <Assistant key={brief.id} creator={me} brief={brief} due={next?.due ?? ""} />}
          </motion.div>
        </div>
        <div role="tablist" aria-label={t.title} className="grid grid-cols-3 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
          {TABS.map(([key, Icon], i) => (
            <button
              key={key} ref={(el) => { tabs.current[i] = el; }} id={`tab-${key}`} type="button" role="tab" aria-selected={tab === key} aria-controls="creator-panel" tabIndex={tab === key ? 0 : -1}
              onClick={() => { setTab(key); setNews(null); }} onKeyDown={(e) => keys(e, i)}
              className={clsx("relative flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] transition-colors", tab === key ? "font-semibold text-ink" : "text-muted")}
            >
              {tab === key && <motion.span layoutId="creator-tab" className="absolute inset-x-6 top-0 h-[3px] rounded-b bg-accent" />}
              <Icon size={21} aria-hidden className={tab === key ? "text-accent-text" : ""} />{t.tabs[key]}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
