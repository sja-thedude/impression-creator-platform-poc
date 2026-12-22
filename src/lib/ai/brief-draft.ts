import { AGES, FORMATS, LANGUAGES, MARKETS, NICHES, OBJECTIVES, TONES, type Locale, type Market, type Niche, type Objective, type Tone } from "@/lib/types";
import type { BriefDraft } from "./types";

const clean = (value: unknown, max: number) => {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  return text || undefined;
};
const only = <T extends string>(value: unknown, allowed: readonly T[]): T[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const kept = allowed.filter((a) => value.includes(a));
  return kept.length ? kept : undefined;
};
const list = (value: unknown) => {
  if (!Array.isArray(value)) return undefined;
  const kept = value.map((v) => clean(v, 90)).filter((v): v is string => Boolean(v)).slice(0, 4);
  return kept.length ? kept : undefined;
};
const between = (value: unknown, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.round(Math.min(max, Math.max(min, value))) : undefined;

/** Model output is untrusted. Keep known values, cap lengths and ranges, and drop the rest. */
export function sanitiseDraft(raw: unknown): BriefDraft {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const r = raw as Record<string, unknown>;
  const tag = clean(r.hashtag, 40)?.replace(/[^\p{L}\p{N}_]/gu, "");
  const draft: BriefDraft = {
    campaign: clean(r.campaign, 60),
    brand: clean(r.brand, 60),
    product: clean(r.product, 80),
    keyMessage: clean(r.keyMessage, 160),
    objective: OBJECTIVES.find((o) => o === r.objective),
    niches: only(r.niches, NICHES),
    markets: only(r.markets, MARKETS),
    ages: only(r.ages, AGES),
    languages: only(r.languages, LANGUAGES),
    formats: only(r.formats, FORMATS),
    tones: only(r.tones, TONES),
    budget: between(r.budget, 5_000, 500_000),
    creatorsNeeded: between(r.creatorsNeeded, 1, 12),
    approvedClaims: list(r.approvedClaims),
    bannedClaims: list(r.bannedClaims),
    hashtag: tag ? `#${tag}` : undefined,
  };
  return Object.fromEntries(Object.entries(draft).filter(([, v]) => v !== undefined)) as BriefDraft;
}

/** Pull the first JSON object out of a model reply, tolerating code fences and chatter. */
export function readJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try { return JSON.parse(text.slice(start, end + 1)); } catch { return null; }
}

const NICHE_WORDS: Record<Niche, RegExp> = {
  food: /coffee|tea\b|food|snack|restaurant|drink|chocolate|قهوة|شاي|طعام|مطعم|مشروب|شوكولا|وجبات/i,
  beauty: /skin|beauty|makeup|cream|serum|perfume|hair|بشرة|جمال|مكياج|كريم|عطر|شعر/i,
  tech: /headphone|phone|app\b|laptop|gadget|tech|software|سماعات|هاتف|تطبيق|تقني|حاسوب/i,
  travel: /hotel|travel|trip|resort|flight|desert|فندق|سفر|رحلة|منتجع|صحراء/i,
  fitness: /gym|fitness|running|sport|protein|sneaker|رياضة|رياضي|لياقة|جري|نادي/i,
  family: /kids|children|family|baby|school|parents|أطفال|عائل|رضع|مدرسة|الأهل/i,
  fashion: /fashion|dress|abaya|clothes|wear\b|bag\b|أزياء|عباية|ملابس|فستان|حقيبة/i,
  home: /home|furniture|sofa|kitchen|decor|منزل|أثاث|مطبخ|ديكور/i,
};
const MARKET_WORDS: Record<Market, RegExp> = {
  uae: /uae|dubai|abu dhabi|sharjah|emirates|الإمارات|دبي|أبوظبي|الشارقة/i,
  ksa: /ksa|saudi|riyadh|jeddah|السعودية|الرياض|جدة/i,
  lebanon: /lebanon|beirut|لبنان|بيروت/i,
  egypt: /egypt|cairo|مصر|القاهرة/i,
  kuwait: /kuwait|الكويت/i,
  india: /india|mumbai|delhi|bengaluru|الهند|مومباي/i,
};
const TONE_WORDS: Partial<Record<Tone, RegExp>> = {
  playful: /fun|playful|funny|مرح|ممتع/i,
  premium: /luxury|premium|elegant|فاخر|راق/i,
  expert: /expert|review|explain|خبير|مراجعة|شرح/i,
  honest: /honest|real|genuine|صادق|حقيقي/i,
  cinematic: /cinematic|film|سينمائي/i,
};
const matches = <T extends string>(words: Partial<Record<T, RegExp>>, idea: string) =>
  (Object.entries(words) as [T, RegExp][]).filter(([, re]) => re.test(idea)).map(([k]) => k);

/** Used when Workers AI is unavailable: reads the idea with plain keyword rules. */
export function sampleDraft(idea: string, locale: Locale): BriefDraft {
  const niches = matches(NICHE_WORDS, idea).slice(0, 2);
  const markets = matches(MARKET_WORDS, idea);
  const tones = matches(TONE_WORDS, idea).slice(0, 2);
  const money = idea.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k|ألف)?\s*(?:aed|dirham|درهم)|(?:aed)\s*(\d+(?:\.\d+)?)\s*(k)?/i);
  const amount = money ? Number(money[1] ?? money[3]) * (money[2] ?? money[4] ? 1000 : 1) : undefined;
  const objective: Objective = /sell|sales|buy|orders|مبيعات|بيع|شراء/i.test(idea) ? "sales" : /launch|new|awareness|إطلاق|جديد/i.test(idea) ? "awareness" : "consideration";
  const arabic = /[\u0600-\u06ff]/.test(idea) || locale === "ar";
  return sanitiseDraft({
    campaign: arabic ? "حملة جديدة" : "New campaign",
    product: idea.split(/[.!؟?\n]/)[0],
    objective,
    niches: niches.length ? niches : ["food"],
    markets: markets.length ? markets : ["uae"],
    ages: ["18-24", "25-34"],
    languages: markets.includes("india") ? ["en"] : ["ar", "en"],
    formats: ["short", "stories"],
    tones: tones.length ? tones : ["warm", "honest"],
    budget: amount ?? 50_000,
    creatorsNeeded: 5,
    keyMessage: arabic ? "فكرة واحدة واضحة يتذكرها الجمهور." : "One clear idea people will remember.",
    hashtag: arabic ? "#حملة_جديدة" : "#NewCampaign",
  });
}
