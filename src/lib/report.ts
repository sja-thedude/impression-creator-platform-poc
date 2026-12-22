import type { Post } from "@/lib/board";
import { TIER_FACTS } from "@/lib/budget";
import { creatorById } from "@/lib/data/creators";
import { tierOf } from "@/lib/tier";
import type { Brief, Creator } from "@/lib/types";

/* Results are simulated from each sample creator's own numbers, so they are repeatable
   and change when posts move on the board. */

const DAY = 86_400_000;
const FADE = 0.42;
const SETTLE_DAYS = 4;

const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

/** A fixed wobble between 0.82 and 1.18 for each post. */
const luck = (id: string) => 0.82 + ([...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 997, 7) / 997) * 0.36;

export const plannedViews = (c: Creator) => c.followers * TIER_FACTS[tierOf(c.followers)].reachRate;

/** Share of a post's views collected by the end of a given day after posting. */
export const collected = (days: number) => (days < 0 ? 0 : 1 - Math.exp(-FADE * (days + 1)));

export type PostResult = { post: Post; creator: Creator; views: number; engagements: number };
export type Point = { date: string; planned: number; delivered: number | null };
export type Report = {
  asOf: string;
  results: PostResult[];
  timeline: Point[];
  views: number;
  plannedToDate: number;
  engagements: number;
  engagementRate: number;
  spent: number;
  committed: number;
  left: number;
  costPerThousand: number;
  labelled: number;
};

export function buildReport(brief: Brief, posts: Post[]): Report {
  const mine = posts.filter((p) => p.briefId === brief.id).flatMap((post) => {
    const creator = creatorById(post.creatorId);
    return creator ? [{ post, creator }] : [];
  });
  const live = mine.filter(({ post }) => post.stage === "published");
  const latest = live.reduce((d, { post }) => (post.due > d ? post.due : d), brief.startDate);
  const settled = addDays(latest, SETTLE_DAYS);
  const asOf = settled > brief.endDate ? brief.endDate : settled;

  const viewsBy = (post: Post, creator: Creator, date: string) => plannedViews(creator) * luck(post.id) * collected(daysBetween(post.due, date));
  const results = live
    .map(({ post, creator }): PostResult => {
      const views = viewsBy(post, creator, asOf);
      return { post, creator, views, engagements: views * creator.engagement };
    })
    .sort((a, b) => b.views - a.views);

  const length = Math.max(1, Math.min(120, daysBetween(brief.startDate, brief.endDate)));
  const timeline = Array.from({ length: length + 1 }, (_, i): Point => {
    const date = addDays(brief.startDate, i);
    return {
      date,
      planned: mine.reduce((s, { post, creator }) => s + plannedViews(creator) * collected(daysBetween(post.due, date)), 0),
      delivered: date > asOf || !live.length ? null : live.reduce((s, { post, creator }) => s + viewsBy(post, creator, date), 0),
    };
  });

  const views = results.reduce((s, r) => s + r.views, 0);
  const engagements = results.reduce((s, r) => s + r.engagements, 0);
  const spent = live.reduce((s, { creator }) => s + creator.rate, 0);
  const committed = mine.reduce((s, { creator }) => s + creator.rate, 0) - spent;
  return {
    asOf, results, timeline, views, engagements, spent, committed,
    plannedToDate: timeline.find((p) => p.date === asOf)?.planned ?? 0,
    engagementRate: views ? engagements / views : 0,
    left: brief.budget - spent - committed,
    costPerThousand: views ? (spent / views) * 1000 : 0,
    labelled: live.length,
  };
}

/** Rounds an axis up to a clean maximum with evenly spaced ticks. */
export function axisTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}
