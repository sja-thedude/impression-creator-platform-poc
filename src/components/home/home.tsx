"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { ArrowRight, Check, CircleDashed, FlaskConical, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Portrait } from "@/components/art/portrait";
import { Scene } from "@/components/art/scene";
import { ButtonLink } from "@/components/ui/primitives";
import { useLocale, useMessages } from "@/i18n";
import { homeText } from "@/i18n/messages/home";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { CREATORS } from "@/lib/data/creators";
import type { Locale, Text } from "@/lib/types";
import { HeroSky } from "./hero-sky";
import { BudgetPreview, CheckPreview, MatchPreview } from "./previews";

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <motion.div data-reveal className={className} initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="group mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-accent-text underline-offset-4 hover:underline">{children}<ArrowRight size={18} aria-hidden className="transition group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" /></Link>;
}

function Row({ title, body, link, href, flip, children }: { title: string; body: string; link: string; href: string; flip?: boolean; children: ReactNode }) {
  return (
    <section className="grid items-center gap-7 lg:grid-cols-2 lg:gap-20">
      <Reveal className={clsx(flip && "lg:order-2")}><h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">{title}</h2><p className="mt-4 max-w-lg text-[17px] text-muted">{body}</p><More href={href}>{link}</More></Reveal>
      <Reveal delay={0.1}>{children}</Reveal>
    </section>
  );
}

const inLocale = (text: Text, l: Locale) => (typeof text === "string" ? text : text[l]);
const card = "group flex h-full flex-col overflow-hidden rounded-[26px] border border-line bg-surface";

export function Home() {
  const t = useMessages(homeText);
  const locale = useLocale();
  const to = (path: string) => `/${locale}${path}`;
  const lists = [
    { title: t.honest.nowTitle, items: t.honest.now, Icon: Check, cls: "text-good" },
    { title: t.honest.sampleTitle, items: t.honest.sample, Icon: FlaskConical, cls: "text-accent-text" },
    { title: t.honest.nextTitle, items: t.honest.next, Icon: CircleDashed, cls: "text-muted" },
  ];
  const brief = SAMPLE_BRIEFS[0];

  return (
    <>
      <HeroSky>
        <div className="max-w-[600px] lg:max-w-[560px]">
          <h1 className="text-[clamp(2.7rem,7.2vw,5rem)] leading-[0.98]! rtl:text-[clamp(2.4rem,6vw,4.3rem)] rtl:leading-[1.3]!">{t.title}</h1>
          <p className="mt-6 max-w-[32rem] text-lg text-muted">{t.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink variant="primary" href={to("/console")} className="min-h-12!">{t.start}</ButtonLink>
            <ButtonLink href={to("/demo")} className="min-h-12! bg-bg/60"><Play size={17} aria-hidden className="fill-current text-accent-text" /> {t.video}</ButtonLink>
          </div>
        </div>
      </HeroSky>

      <div className="mx-auto max-w-[1240px] space-y-28 px-4 pt-24 sm:px-6 lg:space-y-40 lg:pt-36">
        <Row {...t.match} href={to("/console/matches")}><MatchPreview /></Row>

        <Reveal>
          <section className="night relative overflow-hidden rounded-[26px] border border-line">
            <div className="p-6 sm:p-10 lg:absolute lg:inset-y-0 lg:start-0 lg:z-10 lg:flex lg:w-[40%] lg:flex-col lg:items-start lg:justify-center">
              <h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">{t.sky2.title}</h2><p className="mt-4 text-[17px] text-muted">{t.sky2.body}</p><More href={to("/console/constellation")}>{t.sky2.link}</More>
            </div>
            <Image src={`/shots/sky-${locale}.webp`} alt={t.sky2.alt} width={1200} height={760} unoptimized className="ms-auto w-full lg:w-[64%]" />
          </section>
        </Reveal>

        <Row {...t.check} href={to("/console/checker")} flip><CheckPreview /></Row>
        <Row {...t.budget} href={to("/console/budget")}><BudgetPreview /></Row>

        <section className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          <Reveal>
            <div className={card}><div className="p-6 sm:p-9"><h2 className="text-3xl">{t.clientCard.title}</h2><p className="mt-3 max-w-md text-[17px] text-muted">{t.clientCard.body}</p><More href={to("/client")}>{t.clientCard.link}</More></div>
              <div className="mt-auto ps-6 sm:ps-9"><Image src={`/shots/client-${locale}.webp`} alt={t.clientCard.alt} width={1200} height={760} unoptimized className="w-full rounded-ss-2xl border-s border-t border-line transition duration-500 group-hover:-translate-y-1.5" /></div></div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className={card}><div className="p-6 sm:p-9"><h2 className="text-3xl">{t.creatorCard.title}</h2><p className="mt-3 text-[17px] text-muted">{t.creatorCard.body}</p><More href={to("/creator")}>{t.creatorCard.link}</More></div>
              <div className="mx-auto mt-auto h-[400px] w-[72%] max-w-[300px] overflow-hidden rounded-t-[34px] border-x-[6px] border-t-[6px] border-line"><Image src={`/shots/creator-${locale}.webp`} alt={t.creatorCard.alt} width={780} height={1500} unoptimized className="w-full transition duration-700 group-hover:-translate-y-3" /></div></div>
          </Reveal>
        </section>

        <section>
          <Reveal><h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">{t.wall.title}</h2><p className="mt-3 text-[17px] text-muted">{t.wall.body}</p></Reveal>
          <ul aria-hidden className="mt-8 grid grid-cols-6 gap-2 sm:grid-cols-8 sm:gap-3 lg:grid-cols-12">
            {CREATORS.map((x, i) => <motion.li key={x.id} data-reveal initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} whileHover={{ y: -6 }} viewport={{ once: true }} transition={{ delay: (i % 12) * 0.035 }}><Portrait creator={x} className="w-full rounded-2xl" /></motion.li>)}
          </ul>
        </section>

        <Reveal>
          <section className="grid items-center gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <div><h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">{t.both.title}</h2><p className="mt-4 text-[17px] text-muted">{t.both.body}</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(["en", "ar"] as const).map((l) => (
                <div key={l} lang={l} dir={l === "ar" ? "rtl" : "ltr"} className="overflow-hidden rounded-card border border-line bg-surface">
                  <Scene niche="food" className={clsx("h-32 w-full", l === "ar" && "-scale-x-100")} />
                  <div className="p-5"><p className="text-sm text-muted">{inLocale(brief.brand, l)}</p><p className="mt-1 font-display text-xl font-bold">{inLocale(brief.campaign, l)}</p><p className="mt-2 text-muted">{inLocale(brief.keyMessage, l)}</p></div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        <section>
          <Reveal><h2 className="text-[clamp(1.8rem,4vw,2.9rem)]">{t.honest.title}</h2></Reveal>
          <div className="mt-9 grid gap-9 md:grid-cols-3">
            {lists.map(({ title, items, Icon, cls }, i) => (
              <Reveal key={title} delay={i * 0.08}><h3 className="border-b border-line pb-3 text-xl">{title}</h3><ul className="mt-4 space-y-3">{items.map((x) => <li key={x} className="flex gap-3"><Icon size={19} aria-hidden className={clsx("mt-1 shrink-0", cls)} />{x}</li>)}</ul></Reveal>
            ))}
          </div>
        </section>

        <Reveal>
          <section className="rounded-[26px] bg-accent px-6 py-16 text-center text-accent-ink sm:py-20">
            <h2 className="mx-auto max-w-2xl text-[clamp(2rem,5vw,3.4rem)]">{t.end.title}</h2><p className="mx-auto mt-4 max-w-md text-lg">{t.end.body}</p>
            <Link href={to("/console")} className="mt-8 inline-flex min-h-12 items-center rounded-[10px] bg-[#0a0708] px-7 font-semibold text-white transition hover:-translate-y-0.5 active:scale-[.98]">{t.start}</Link>
          </section>
        </Reveal>
      </div>
    </>
  );
}
