import type { Locale } from "@/lib/types";
import type { BriefContext } from "./types";

export type AssistantFacts = { creator: string; brief: BriefContext; due: string };

const TOPICS = [
  ["label", /#?\bads?\b|label|disclos|paid|sponsor|إعلان|اعلان|إفصاح|مدفوع/i],
  ["caption", /caption|write|idea|hook|script|start|نص|اكتب|فكرة|أفكار|بداية/i],
  ["claims", /claim|say|avoid|allowed|can i|not allowed|عبارات|أقول|اقول|ممنوع|مسموح|تجنب/i],
  ["due", /when|deadline|due|date|late|متى|موعد|تاريخ|تأخ/i],
] as const;

/** Built-in answers, used when Workers AI is busy or offline. They only repeat facts from the brief. */
export function sampleAnswer(message: string, { brief, due }: AssistantFacts, locale: Locale): string {
  const topic = TOPICS.find(([, words]) => words.test(message))?.[0];
  const approved = brief.approvedClaims.join(locale === "ar" ? "، " : ", ");
  const banned = brief.bannedClaims.join(locale === "ar" ? "، " : ", ");
  if (locale === "ar") {
    switch (topic) {
      case "label": return "ابدأ النص بوسم #إعلان حتى يعرف الجميع أن المحتوى مدفوع. لا تضعه في آخر النص ولا بين وسوم كثيرة.";
      case "caption": return `جرّب هذا: #إعلان ${brief.keyMessage} ${brief.approvedClaims[0] ?? ""}. ${brief.hashtag}`;
      case "claims": return `يمكنك قول: ${approved || "لا توجد عبارات محددة"}. تجنّب: ${banned || "لا توجد عبارات محددة"}.`;
      case "due": return due ? `موعد التسليم ${due}. أرسل النص قبل ذلك بيومين ليتسنى للعميل مراجعته.` : "لا يوجد موعد محدد بعد. ستجده هنا بعد قبول الحملة.";
      default: return "يمكنني مساعدتك في كتابة النص، وتوضيح الإعلان، وما يمكن قوله، ومواعيد التسليم. عمّ تريد أن تسأل؟";
    }
  }
  switch (topic) {
    case "label": return "Start your caption with #ad so everyone knows it's paid. Don't leave it to the end or hide it in a row of hashtags.";
    case "caption": return `Try this: #ad ${brief.keyMessage} ${brief.approvedClaims[0] ?? ""}. ${brief.hashtag}`;
    case "claims": return `You can say: ${approved || "nothing specific is listed"}. Avoid: ${banned || "nothing specific is listed"}.`;
    case "due": return due ? `Your post is due on ${due}. Send the caption two days early so the client has time to review it.` : "There's no date yet. You'll see it here once you accept a campaign.";
    default: return "I can help with captions, ad labels, what you can say, and deadlines. What would you like to know?";
  }
}
