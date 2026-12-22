import type { AgeBand, Format, Language, Market, Niche, Objective, Tier, Tone } from "@/lib/types";
import { defineMessages } from "../define";

const AGE: Record<AgeBand, string> = { "18-24": "18–24", "25-34": "25–34", "35-44": "35–44", "45+": "45+" };
/** Isolated left to right, so ranges do not flip inside Arabic text. */
const AGE_AR = Object.fromEntries(Object.entries(AGE).map(([k, v]) => [k, `\u2066${v}\u2069`])) as Record<AgeBand, string>;

export const common = defineMessages({
  en: {
    appName: "The Impression Creator Platform",
    poc: "(Proof of Concept)",
    notice: "Proof of concept by SJA. Not affiliated with or endorsed by The Impression.",
    sample: "Sample data",
    skip: "Skip to content",
    nav: { console: "Agency console", client: "Client dashboard", creator: "Creator app", menu: "Menu", close: "Close menu", main: "Main" },
    toDark: "Switch to dark theme",
    toLight: "Switch to light theme",
    switchLang: "العربية",
    footer: {
      about: "Built by SJA, a job applicant, to show how a creator campaign could run from brief to report. All creators, brands and numbers are invented.",
      explore: "Explore", demo: "Demo video",
      source: "Source code",
      made: "Artwork is original and made for this project.",
    },
    notFound: { title: "This star isn't on the chart", body: "The page may have moved, or the link has a typo.", home: "Go to the home page" },
    error: { title: "Something went wrong on this page", body: "Your saved work is still in this browser. Try loading the page again.", retry: "Try again" },
    niche: { food: "Food and drink", beauty: "Beauty", tech: "Tech", travel: "Travel", fitness: "Fitness", family: "Family", fashion: "Fashion", home: "Home" } as Record<Niche, string>,
    market: { uae: "UAE", ksa: "Saudi Arabia", lebanon: "Lebanon", egypt: "Egypt", kuwait: "Kuwait", india: "India" } as Record<Market, string>,
    language: { ar: "Arabic", en: "English", hi: "Hindi" } as Record<Language, string>,
    format: { short: "Short video", long: "Long video", stories: "Stories", photo: "Photo posts" } as Record<Format, string>,
    tone: { warm: "Warm", playful: "Playful", expert: "Expert", cinematic: "Cinematic", honest: "Honest", premium: "Premium" } as Record<Tone, string>,
    objective: { awareness: "Get noticed", consideration: "Build interest", sales: "Drive sales" } as Record<Objective, string>,
    tier: { nano: "Nano", micro: "Micro", mid: "Mid-size", macro: "Large" } as Record<Tier, string>,
    age: AGE,
  },
  ar: {
    appName: "منصة صنّاع المحتوى The Impression",
    poc: "(نموذج أولي)",
    notice: "نموذج أولي من إعداد SJA. غير تابع لشركة The Impression ولا معتمد منها.",
    sample: "بيانات تجريبية",
    skip: "انتقل إلى المحتوى",
    nav: { console: "لوحة الوكالة", client: "لوحة العميل", creator: "تطبيق صانع المحتوى", menu: "القائمة", close: "إغلاق القائمة", main: "الرئيسية" },
    toDark: "التبديل إلى المظهر الداكن",
    toLight: "التبديل إلى المظهر الفاتح",
    switchLang: "English",
    footer: {
      about: "أعدّته SJA ضمن طلب توظيف لتوضيح كيف يمكن أن تسير حملة مع صنّاع المحتوى من الموجز إلى التقرير. جميع الأسماء والعلامات والأرقام من وحي الخيال.",
      explore: "استكشف", demo: "فيديو العرض",
      source: "الشيفرة المصدرية",
      made: "الرسومات أصلية ومصممة لهذا المشروع.",
    },
    notFound: { title: "هذه النجمة ليست على الخريطة", body: "ربما نُقلت الصفحة أو أن الرابط غير صحيح.", home: "إلى الصفحة الرئيسية" },
    error: { title: "حدث خطأ في هذه الصفحة", body: "عملك ما زال محفوظًا في هذا المتصفح. جرّب تحميل الصفحة مرة أخرى.", retry: "إعادة المحاولة" },
    niche: { food: "طعام ومشروبات", beauty: "جمال", tech: "تقنية", travel: "سفر", fitness: "لياقة", family: "عائلة", fashion: "أزياء", home: "منزل" },
    market: { uae: "الإمارات", ksa: "السعودية", lebanon: "لبنان", egypt: "مصر", kuwait: "الكويت", india: "الهند" },
    language: { ar: "العربية", en: "الإنجليزية", hi: "الهندية" },
    format: { short: "فيديو قصير", long: "فيديو طويل", stories: "قصص", photo: "منشورات صور" },
    tone: { warm: "دافئ", playful: "مرح", expert: "خبير", cinematic: "سينمائي", honest: "صادق", premium: "راقٍ" },
    objective: { awareness: "لفت الانتباه", consideration: "بناء الاهتمام", sales: "زيادة المبيعات" },
    tier: { nano: "صغير جدًا", micro: "صغير", mid: "متوسط", macro: "كبير" },
    age: AGE_AR,
  },
});
