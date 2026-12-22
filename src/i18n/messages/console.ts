import type { BriefPart } from "@/lib/brief-progress";
import { defineMessages } from "../define";

export const consoleText = defineMessages({
  en: {
    nav: { label: "Agency console", brief: "Brief", matches: "Matches", constellation: "Constellation", checker: "Content checker", budget: "Budget", board: "War room" },
    working: "Campaign",
    untitled: "Untitled campaign",
    newBrief: "New brief",
    reset: "Reset sample data",
    resetAsk: "Reset everything to the original sample data? Your own briefs in this browser will be removed.",
  },
  ar: {
    nav: { label: "لوحة الوكالة", brief: "الموجز", matches: "المطابقة", constellation: "الكوكبة", checker: "فحص المحتوى", budget: "الميزانية", board: "غرفة العمليات" },
    working: "الحملة",
    untitled: "حملة بلا عنوان",
    newBrief: "موجز جديد",
    reset: "استعادة البيانات التجريبية",
    resetAsk: "هل تريد استعادة البيانات التجريبية الأصلية؟ ستُحذف الموجزات التي أضفتها في هذا المتصفح.",
  },
});

export const briefText = defineMessages({
  en: {
    title: "Write the brief",
    intro: "Describe the campaign once. Matching, content checks and the budget all read from this page.",
    ai: {
      title: "Start from a sentence",
      hint: "Say what you're launching, where, for whom and the budget.",
      label: "Campaign idea",
      placeholder: "Example: Launch a cardamom cold brew in Dubai and Riyadh for young hosts, AED 60,000",
      go: "Draft the brief",
      working: "Drafting your brief…",
      live: "Drafted by Workers AI. Read it through before you use it.",
      sample: "Workers AI is busy right now, so this is a sample draft made from keywords in your idea.",
      errors: { too_short: "Add a little more detail, at least 10 characters.", too_long: "That's too long. Keep it under 500 characters.", network: "We couldn't reach the server. Check your connection and try again." } as Record<string, string>,
      undo: "Undo",
    },
    sections: { basics: "The campaign", audience: "Who should see it", creators: "Who should make it", message: "What to say", plan: "Budget and dates" },
    f: {
      campaign: "Campaign name", brand: "Brand", product: "Product or service", objective: "Main goal",
      markets: "Markets", ages: "Age groups", languages: "Content languages", niches: "Creator topics", formats: "Formats", tones: "Tone",
      keyMessage: "Key message", approved: "Claims creators may make", banned: "Claims to avoid", hashtag: "Campaign hashtag",
      budget: "Creator budget", creators: "Creators needed", start: "Start date", end: "End date",
    },
    addClaim: "Add", claimPlaceholder: "Add a claim", remove: "Remove", fewer: "Fewer creators", more: "More creators",
    sheet: { title: "Brief sheet", ready: "Ready for matching", left: (n: number) => (n === 1 ? "1 part left" : `${n} parts left`), empty: "Not filled in yet", say: "Say", avoid: "Avoid", creators: (n: number) => (n === 1 ? "1 creator" : `${n} creators`) },
    parts: { campaign: "Name and brand", product: "Product", message: "Key message", audience: "Markets and ages", people: "Topics and languages", style: "Formats and tone", claims: "Claims", plan: "Hashtag and dates" } as Record<BriefPart, string>,
    next: "Find creators",
    missing: "Finish these parts first:",
    saved: "Saved in this browser",
  },
  ar: {
    title: "اكتب الموجز",
    intro: "صِف الحملة مرة واحدة. المطابقة وفحص المحتوى والميزانية تعتمد كلها على هذه الصفحة.",
    ai: {
      title: "ابدأ بجملة واحدة",
      hint: "اذكر ما ستطلقه وأين ولمن وبأي ميزانية.",
      label: "فكرة الحملة",
      placeholder: "مثال: إطلاق قهوة باردة بالهيل في دبي والرياض للمضيفين الشباب بميزانية 60 ألف درهم",
      go: "اكتب المسودة",
      working: "جارٍ كتابة المسودة…",
      live: "كتبها Workers AI. راجعها قبل استخدامها.",
      sample: "خدمة Workers AI مشغولة الآن، لذا هذه مسودة تجريبية مبنية على كلمات فكرتك.",
      errors: { too_short: "أضف تفاصيل أكثر، 10 أحرف على الأقل.", too_long: "النص طويل. اجعله أقل من 500 حرف.", network: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى." },
      undo: "تراجع",
    },
    sections: { basics: "الحملة", audience: "من سيشاهدها", creators: "من سيصنعها", message: "ماذا نقول", plan: "الميزانية والتواريخ" },
    f: {
      campaign: "اسم الحملة", brand: "العلامة التجارية", product: "المنتج أو الخدمة", objective: "الهدف الرئيسي",
      markets: "الأسواق", ages: "الفئات العمرية", languages: "لغات المحتوى", niches: "مجالات صنّاع المحتوى", formats: "أنواع المحتوى", tones: "الأسلوب",
      keyMessage: "الرسالة الأساسية", approved: "عبارات مسموح بها", banned: "عبارات يجب تجنبها", hashtag: "وسم الحملة",
      budget: "ميزانية صنّاع المحتوى", creators: "عدد صنّاع المحتوى", start: "تاريخ البدء", end: "تاريخ الانتهاء",
    },
    addClaim: "إضافة", claimPlaceholder: "أضف عبارة", remove: "إزالة", fewer: "تقليل العدد", more: "زيادة العدد",
    sheet: { title: "ملخص الموجز", ready: "جاهز للمطابقة", left: (n: number) => (n === 1 ? "بقي جزء واحد" : n === 2 ? "بقي جزءان" : `بقيت ${n} أجزاء`), empty: "لم يُملأ بعد", say: "نقول", avoid: "نتجنب", creators: (n: number) => `صنّاع المحتوى: ${n}` },
    parts: { campaign: "الاسم والعلامة", product: "المنتج", message: "الرسالة الأساسية", audience: "الأسواق والأعمار", people: "المجالات واللغات", style: "الأنواع والأسلوب", claims: "العبارات", plan: "الوسم والتواريخ" },
    next: "ابحث عن صنّاع المحتوى",
    missing: "أكمل هذه الأجزاء أولًا:",
    saved: "محفوظ في هذا المتصفح",
  },
});
