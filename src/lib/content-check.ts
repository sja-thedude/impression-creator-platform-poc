import type { Brief, Text } from "@/lib/types";

export type IssueCode =
  | "disclosure_missing" | "disclosure_denied" | "disclosure_vague" | "disclosure_buried"
  | "banned_claim" | "health_claim" | "absolute_claim" | "unapproved_number" | "hashtag_missing" | "off_topic_brand";
export type Severity = "stop" | "fix" | "note";
export type Issue = { code: IssueCode; severity: Severity; /** Range in the original caption. */ span?: [number, number]; quote?: string };
export type CheckResult = { verdict: "clear" | "fix" | "stop"; disclosed: boolean; issues: Issue[] };

/** Social apps cut captions off at roughly this point, so a label after it is easy to miss. */
export const VISIBLE_CHARS = 125;

/**
 * Lower-cases, removes Arabic vowel marks and unifies letter variants, keeping a map
 * back to the original so highlights land on the right characters.
 */
export function normalise(text: string): { text: string; at: number[] } {
  let out = "";
  const at: number[] = [];
  let index = 0;
  for (const ch of text) {
    let c = ch.toLowerCase();
    if (/[\u064b-\u065f\u0670\u0640\u200c-\u200f\u2066-\u2069]/.test(c)) c = "";
    else if (/[أإآٱ]/.test(c)) c = "ا";
    else if (c === "ى") c = "ي";
    else if (c === "ة") c = "ه";
    else if (/[’‘]/.test(c)) c = "'";
    else if (/[٠-٩]/.test(c)) c = String(c.charCodeAt(0) - 0x660);
    else if (/\s/.test(c)) c = " ";
    for (let i = 0; i < c.length; i++) at.push(index);
    out += c;
    index += ch.length;
  }
  at.push(index);
  return { text: out, at };
}

const L = "[\\p{L}\\p{N}_]";
/** A whole word in English. In Arabic, allow the one-letter prefixes and "the" that attach to words. */
const word = (body: string) => new RegExp(`(?<!${L})(?:${body})(?!${L})`, "giu");
const arabic = (body: string) => new RegExp(`(?<!${L})(?:[وفبكل]?(?:ال)?)(?:${body})(?!${L})`, "giu");

const CLEAR = [
  /#(?:ad|advert|advertisement|sponsored|paidpartnership|paidad)(?![\p{L}\p{N}_])/giu,
  word("paid (?:partnership|ad|advertisement|promotion|collaboration)|sponsored(?: (?:by|post|content))?|advertisement|this is an ad"),
  /^\s*ad\s*[:|\-–]/giu,
  /#(?:اعلان|اعلان_مدفوع|شراكه_مدفوعه|محتوي_مدفوع|برعايه)(?![\p{L}\p{N}_])/giu,
  arabic("شراكه مدفوعه|اعلان مدفوع|محتوي مدفوع|تعاون مدفوع"),
  /^\s*اعلان\s*[:|\-–]/giu,
];
const VAGUE = [
  /#(?:sp|spon|collab|partner|ambassador|gifted|pr)(?![\p{L}\p{N}_])/giu,
  word("(?:in )?(?:collab|collaboration|partnership) with|thanks to|gifted by"),
  /#(?:تعاون|هديه|سفير|سفيره)(?![\p{L}\p{N}_])/giu,
  word("بالتعاون مع|شكرا ل\\p{L}+|هديه من"),
];
const DENIED = [word("(?:not|isn't|is not|never) (?:an? )?(?:ad|advert|advertisement|sponsored|paid (?:ad|partnership|promotion))"), /#(?:notanad|notsponsored|ليس_اعلان)(?![\p{L}\p{N}_])/giu, word("(?:ليس|ليست|مو|مش) (?:هذا )?(?:اعلانا?|دعايه|شراكه مدفوعه)(?: مدفوعا?)?")];

const HEALTH = [
  word("cures?|heals?|treats? (?:your |the )?(?:acne|eczema|pain|anxiety|stress|insomnia|illness|disease|skin)|clinically proven|doctor(?:s)? recommend(?:ed)?|dermatologist (?:approved|recommended|tested)|detox(?:es|ifying)?|(?:lose|losing) weight|weight loss|burns? fat|boosts? immunity|anti-?bacterial|medical grade"),
  arabic("يعالج|تعالج|يشفي|تشفي|علاج|مثبت علميا|مثبت سريريا|معتمد من (?:ال)?اطباء(?: \\p{L}+)?|انقاص الوزن|خساره الوزن|يحرق الدهون|تحرق الدهون|يعزز المناعه|تعزز المناعه"),
];
const ABSOLUTE = [
  word("the best|best (?:in|on) the (?:world|market|region|planet)|number one|no\\.? ?1|world'?s (?:best|first|leading)|guaranteed?|100 ?% (?:safe|effective|natural|guaranteed)|never fails|perfect for everyone|risk[- ]free|miracle"),
  /#1(?!\d)/gu,
  arabic("الافضل (?:في|ب)\\p{L}* ?\\p{L}*|افضل \\p{L}+ في (?:العالم|السوق|المنطقه)|رقم (?:1|واحد)|مضمون(?:ه)?|بدون اي مخاطر|معجزه|خارق(?:ه)?"),
];
const NUMBERS = /(?<![\p{L}\p{N}_#@])(?:(?:aed|usd|sar|\$|€)\s*)?\d+(?:[.,]\d+)*(?:\s*(?:%|٪|percent|aed|usd|sar|dirhams?|riyals?|hours?|days?|weeks?|months?|times|x|درهم|ريال|بالمئه|بالمايه|في المئه|ساعه|ساعات|يوم|ايام|يوما|اسبوع|اسابيع|شهر|اشهر|مرات|مره))(?![\p{L}\p{N}_])/giu;

type Hit = [number, number];
const hits = (patterns: RegExp[], text: string): Hit[] =>
  patterns.flatMap((p) => [...text.matchAll(new RegExp(p.source, p.flags))].map((m): Hit => [m.index, m.index + m[0].length]));
const touches = (a: Hit, b: Hit) => a[0] < b[1] && b[0] < a[1];
const both = (t: Text) => (typeof t === "string" ? [t] : [t.en, t.ar]);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a phrase even when the spacing or punctuation between its words differs. */
function phrase(text: string, wanted: string): Hit[] {
  const words = normalise(wanted).text.split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  if (!words.length) return [];
  const stem = words.map((w) => {
    const e = escape(w);
    // "helps" should also catch "help" and "helped".
    return /^[a-z]{4,}s$/.test(w) ? `${escape(w.slice(0, -1))}(?:s|ed|ing)?` : /^[a-z]{4,}$/.test(w) ? `${e}(?:s|ed|ing)?` : e;
  });
  return hits([new RegExp(`(?<!${L})(?:[وفبكل]?(?:ال)?)${stem.join("[^\\p{L}\\p{N}]+")}(?!${L})`, "giu")], text);
}

const RANK: Record<Severity, number> = { stop: 0, fix: 1, note: 2 };

export function checkContent(caption: string, brief: Pick<Brief, "approvedClaims" | "bannedClaims" | "hashtag">, otherBrands: string[] = []): CheckResult {
  const { text, at } = normalise(caption);
  const issues: Issue[] = [];
  const add = (code: IssueCode, severity: Severity, hit?: Hit) => {
    if (!hit) return void issues.push({ code, severity });
    // The end maps to the character after the last one matched.
    const span: [number, number] = [at[hit[0]], at[hit[1]] ?? caption.length];
    issues.push({ code, severity, span, quote: caption.slice(...span).trim() });
  };

  // Disclosure. A denial cancels any label it contains.
  const denied = hits(DENIED, text);
  const clear = hits(CLEAR, text).filter((h) => !denied.some((d) => touches(d, h))).sort((a, b) => a[0] - b[0]);
  const vague = hits(VAGUE, text);
  if (denied.length) add("disclosure_denied", "stop", denied[0]);
  else if (!clear.length && vague.length) add("disclosure_vague", "stop", vague[0]);
  else if (!clear.length) add("disclosure_missing", "stop");
  else if (at[clear[0][0]] >= VISIBLE_CHARS) add("disclosure_buried", "fix", clear[0]);

  // Claims. The brief comes first, then general risk words, and each stretch is reported once.
  const taken: Hit[] = [];
  const approved = brief.approvedClaims.flatMap(both).flatMap((p) => phrase(text, p));
  const report = (code: IssueCode, severity: Severity, found: Hit[]) => {
    for (const h of found.sort((a, b) => a[0] - b[0])) {
      if (taken.some((t) => touches(t, h)) || approved.some((a) => touches(a, h))) continue;
      taken.push(h);
      add(code, severity, h);
    }
  };
  for (const claim of brief.bannedClaims.flatMap(both)) {
    for (const h of phrase(text, claim)) if (!taken.some((t) => touches(t, h))) { taken.push(h); add("banned_claim", "stop", h); }
  }
  report("health_claim", "stop", hits(HEALTH, text));
  report("absolute_claim", "fix", hits(ABSOLUTE, text));
  report("unapproved_number", "fix", hits([NUMBERS], text));
  report("off_topic_brand", "note", otherBrands.flatMap((b) => phrase(text, b)));

  const tag = normalise(brief.hashtag).text;
  if (tag.length > 1 && !new RegExp(`${escape(tag)}(?!${L})`, "iu").test(text)) add("hashtag_missing", "fix");

  issues.sort((a, b) => RANK[a.severity] - RANK[b.severity] || (a.span?.[0] ?? -1) - (b.span?.[0] ?? -1));
  const verdict = issues.some((i) => i.severity === "stop") ? "stop" : issues.some((i) => i.severity === "fix") ? "fix" : "clear";
  return { verdict, disclosed: clear.length > 0 && !denied.length, issues };
}

/** A safe rewrite with no model involved: cut the sentences that broke a rule, then add the label and hashtag. */
export function sampleRewrite(caption: string, brief: Pick<Brief, "approvedClaims" | "bannedClaims" | "hashtag" | "keyMessage">): string {
  const isArabic = /[\u0600-\u06ff]/.test(caption);
  const bad = checkContent(caption, brief).issues.filter((i) => i.span && !i.code.startsWith("disclosure_buried"));
  let cursor = 0;
  const kept = (caption.match(/[^.!?؟\n]+(?:[.!?؟]+(?=\s|$)|\n|$)|[.!?؟\n]/gu) ?? []).filter((sentence) => {
    const start = cursor;
    cursor += sentence.length;
    return !bad.some((i) => i.span![0] < cursor && start < i.span![1]);
  });
  const body = kept.join("").replace(/#(?:ad|إعلان|اعلان)(?![\p{L}\p{N}_])/giu, "").replace(/[ \t]+/g, " ").trim();
  const message = typeof brief.keyMessage === "string" ? brief.keyMessage : brief.keyMessage[isArabic ? "ar" : "en"];
  const label = isArabic ? "#إعلان" : "#ad";
  const tagged = body.toLowerCase().includes(brief.hashtag.toLowerCase()) ? "" : brief.hashtag;
  return [label, body.replace(/[\s#]+$/u, "") || message, tagged].filter(Boolean).join(" ");
}
