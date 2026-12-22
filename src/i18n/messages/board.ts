import type { ClientDecision, MoveBlock, Stage } from "@/lib/board";
import { defineMessages } from "../define";

export const boardText = defineMessages({
  en: {
    title: "Campaign war room",
    intro: "Drag a post to its next stage, or use the menu on the card. Unsafe or unapproved posts can't move ahead.",
    stage: { brief: "Briefed", shortlist: "Creator agreed", production: "In production", review: "In review", approved: "Approved", published: "Published" } as Record<Stage, string>,
    board: "Campaign board", count: (n: number) => (n === 1 ? "1 post" : `${n} posts`),
    due: (d: string) => `Due ${d}`, moveTo: "Stage", open: "Open post",
    check: { clear: "Passes the check", fix: "Small edits needed", stop: "Fails the check" },
    client: { waiting: "Waiting for client", approved: "Client approved", changes: "Client wants changes" } as Record<ClientDecision, string>,
    block: {
      needs_caption: "Add a caption before sending this post to review.",
      check_failed: "This post fails the content check. Fix the caption first.",
      needs_client: "The client hasn't approved this post yet. They can do that in the client dashboard.",
    } as Record<MoveBlock, string>,
    movedTo: (name: string, stage: string) => `${name}: moved to ${stage}`,
    addShort: "Add shortlisted creators", added: (n: number) => (n === 1 ? "1 post added" : `${n} posts added`), nothing: "Everyone on the shortlist already has a post.",
    emptyCol: "Drop a post here", empty: "No posts for this campaign yet. Shortlist creators, then add them here.",
    caption: "Caption", captionHint: "Saving a new caption asks the client to approve it again.", save: "Save caption", close: "Close", note: "Client note",
    noCaption: "No caption yet",
  },
  ar: {
    title: "غرفة عمليات الحملة",
    intro: "اسحب المنشور إلى مرحلته التالية أو استخدم القائمة في البطاقة. لا تتقدم المنشورات التي فيها مخاطر أو التي لم تُعتمد.",
    stage: { brief: "أُرسل الموجز", shortlist: "تم الاتفاق", production: "قيد الإنتاج", review: "قيد المراجعة", approved: "معتمد", published: "منشور" },
    board: "لوحة الحملة", count: (n: number) => `المنشورات: ${n}`,
    due: (d: string) => `الموعد ${d}`, moveTo: "المرحلة", open: "افتح المنشور",
    check: { clear: "اجتاز الفحص", fix: "يحتاج تعديلات بسيطة", stop: "لم يجتز الفحص" },
    client: { waiting: "بانتظار العميل", approved: "وافق العميل", changes: "طلب العميل تعديلات" },
    block: {
      needs_caption: "أضف نصًا قبل إرسال المنشور إلى المراجعة.",
      check_failed: "لم يجتز هذا المنشور فحص المحتوى. صحّح النص أولًا.",
      needs_client: "لم يوافق العميل على هذا المنشور بعد. يمكنه ذلك من لوحة العميل.",
    },
    movedTo: (name: string, stage: string) => `${name}: نُقل إلى ${stage}`,
    addShort: "أضف القائمة المختصرة", added: (n: number) => `أُضيفت منشورات: ${n}`, nothing: "لكل من في القائمة المختصرة منشور بالفعل.",
    emptyCol: "أفلت منشورًا هنا", empty: "لا توجد منشورات لهذه الحملة بعد. اختر صنّاع المحتوى ثم أضفهم هنا.",
    caption: "نص المنشور", captionHint: "حفظ نص جديد يتطلب موافقة العميل من جديد.", save: "حفظ النص", close: "إغلاق", note: "ملاحظة العميل",
    noCaption: "لا يوجد نص بعد",
  },
});
