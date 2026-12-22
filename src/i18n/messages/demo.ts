import { defineMessages } from "../define";

export const demoText = defineMessages({
  en: {
    title: "Demo video", intro: "A two-minute tour, from a one-sentence brief to the client's report. English voice, with subtitles.",
    label: "Demo video of the platform", captions: "English subtitles", failed: "The video didn't load.", download: "Open the video file",
    note: "Recorded from this site with sample data. The voice is computer-generated.", tryIt: "Now try it yourself", start: "Open the console", creator: "Open the creator app",
  },
  ar: {
    title: "فيديو العرض", intro: "جولة في دقيقتين، من موجز بجملة واحدة إلى تقرير العميل. الصوت والترجمة النصية بالإنجليزية.",
    label: "فيديو يعرض المنصة", captions: "ترجمة نصية بالإنجليزية", failed: "لم يُحمّل الفيديو.", download: "افتح ملف الفيديو",
    note: "سُجّل من هذا الموقع ببيانات تجريبية، والصوت مولّد بالحاسوب.", tryIt: "جرّب بنفسك الآن", start: "افتح لوحة الوكالة", creator: "افتح تطبيق صانع المحتوى",
  },
});
