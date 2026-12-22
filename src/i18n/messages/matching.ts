import type { Factor } from "@/lib/matching";
import { defineMessages } from "../define";

export type ReasonFacts = { percent: string; markets: string; topic: string; also: string; count: number; wanted: number; over: string; strong: boolean };
type Say = Record<Factor, (x: ReasonFacts) => string>;

export const matchText = defineMessages({
  en: {
    title: "Creators who fit",
    intro: "Every score is worked out from the brief, so you can see what earned the points and what lost them.",
    score: "Match score",
    outOf: (n: number) => `${n} out of 100`,
    show: "Show all", best: "75 and up", topics: "Topic", anyTopic: "Any topic",
    results: (n: number) => (n === 1 ? "1 creator" : `${n} creators`),
    followers: "Followers", engagement: "Engagement", fee: "Fee per post", size: "Size",
    good: "Why they fit", weak: "Worth checking", noWeak: "Nothing stands out against this brief.",
    full: "Score breakdown", points: (a: string, b: number) => `${a} of ${b}`,
    add: "Add to shortlist", added: "On shortlist", removeFrom: "Remove from shortlist",
    shortlist: "Shortlist", of: (a: number, b: number) => `${a} of ${b} creators`, fees: "Total fees", left: "Left in budget", over: "Over budget",
    emptyShort: "Add creators and their fees will total up here.",
    explore: "See them as a constellation",
    none: "No creators match these filters.", clear: "Clear filters",
    factor: { topic: "Topic", market: "Audience location", age: "Audience age", language: "Language", format: "Formats", tone: "Tone", cost: "Fee", trust: "Ad labelling" } as Record<Factor, string>,
    say: {
      topic: (x) => (x.strong ? `${x.topic} is their main topic` : x.count > 0 ? `${x.topic} is their main topic, with ${x.also} on the side` : `They mostly cover ${x.topic}, which isn't in the brief`),
      market: (x) => (x.strong ? `${x.percent} of their audience is in ${x.markets}` : `Only ${x.percent} of their audience is in ${x.markets}`),
      age: (x) => (x.strong ? `${x.percent} of their audience is in your age groups` : `Only ${x.percent} of their audience is in your age groups`),
      language: (x) => (x.count === 0 ? "They don't post in a language from the brief" : x.count === x.wanted ? "They post in every language you asked for" : `They post in ${x.count} of your ${x.wanted} languages`),
      format: (x) => (x.count === 0 ? "They don't usually make the formats you asked for" : x.count === x.wanted ? "They make every format you asked for" : `They make ${x.count} of your ${x.wanted} formats`),
      tone: (x) => (x.count === 0 ? "Their usual tone is different from the brief" : x.count === x.wanted ? "Their tone matches the brief" : "Their tone partly matches the brief"),
      cost: (x) => (x.strong ? "Their fee fits an even split of the budget" : `Their fee is ${x.over} above an even split of the budget`),
      trust: (x) => (x.strong ? `They labelled ${x.percent} of past ads clearly` : `They labelled only ${x.percent} of past ads clearly`),
    } as Say,
  },
  ar: {
    title: "صنّاع محتوى مناسبون",
    intro: "تُحسب كل درجة من الموجز نفسه، لترى ما الذي رفعها وما الذي خفضها.",
    score: "درجة المطابقة",
    outOf: (n: number) => `${n} من 100`,
    show: "عرض الكل", best: "75 فأكثر", topics: "المجال", anyTopic: "كل المجالات",
    results: (n: number) => `عدد النتائج: ${n}`,
    followers: "المتابعون", engagement: "التفاعل", fee: "الأجر لكل منشور", size: "الحجم",
    good: "أسباب الملاءمة", weak: "نقاط تستحق المراجعة", noWeak: "لا شيء يتعارض مع هذا الموجز.",
    full: "تفاصيل الدرجة", points: (a: string, b: number) => `${a} من ${b}`,
    add: "أضف إلى القائمة", added: "في القائمة", removeFrom: "إزالة من القائمة",
    shortlist: "القائمة المختصرة", of: (a: number, b: number) => `${a} من ${b}`, fees: "مجموع الأجور", left: "المتبقي من الميزانية", over: "فوق الميزانية",
    emptyShort: "أضف صنّاع محتوى وسيظهر مجموع أجورهم هنا.",
    explore: "شاهدهم ككوكبة",
    none: "لا توجد نتائج لهذه المرشحات.", clear: "مسح المرشحات",
    factor: { topic: "المجال", market: "موقع الجمهور", age: "عمر الجمهور", language: "اللغة", format: "نوع المحتوى", tone: "الأسلوب", cost: "الأجر", trust: "توضيح الإعلانات" },
    say: {
      topic: (x) => (x.strong ? `المجال الأساسي: ${x.topic}` : x.count > 0 ? `المجال الأساسي ${x.topic}، مع محتوى في ${x.also}` : `المجال الأساسي ${x.topic} وهو خارج الموجز`),
      market: (x) => (x.strong ? `${x.percent} من الجمهور في ${x.markets}` : `${x.percent} فقط من الجمهور في ${x.markets}`),
      age: (x) => (x.strong ? `${x.percent} من الجمهور ضمن الفئات العمرية المطلوبة` : `${x.percent} فقط من الجمهور ضمن الفئات العمرية المطلوبة`),
      language: (x) => (x.count === 0 ? "لا ينشر بأي لغة من لغات الموجز" : x.count === x.wanted ? "ينشر بكل اللغات المطلوبة" : `ينشر بعدد ${x.count} من ${x.wanted} من اللغات المطلوبة`),
      format: (x) => (x.count === 0 ? "لا يقدّم عادة أنواع المحتوى المطلوبة" : x.count === x.wanted ? "يقدّم كل أنواع المحتوى المطلوبة" : `يقدّم ${x.count} من ${x.wanted} من الأنواع المطلوبة`),
      tone: (x) => (x.count === 0 ? "الأسلوب المعتاد مختلف عن الموجز" : x.count === x.wanted ? "الأسلوب مطابق للموجز" : "الأسلوب مطابق جزئيًا للموجز"),
      cost: (x) => (x.strong ? "الأجر ضمن الحصة المتساوية من الميزانية" : `الأجر أعلى بنسبة ${x.over} من الحصة المتساوية من الميزانية`),
      trust: (x) => (x.strong ? `وُضّح ${x.percent} من الإعلانات السابقة بشكل صريح` : `وُضّح ${x.percent} فقط من الإعلانات السابقة بشكل صريح`),
    },
  },
});
