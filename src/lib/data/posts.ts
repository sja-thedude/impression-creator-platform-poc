import type { Post } from "@/lib/board";

/* Sample data. Captions are written to show different results in the content checker. */
export const SAMPLE_POSTS: Post[] = [
  { id: "p1", briefId: "zafrelle", creatorId: "layan", format: "short", stage: "published", due: "2027-01-14", client: "approved", caption: { en: "#ad The doorbell rang and the coffee was already cold. Brewed with real cardamom. #FirstCupLastGuest", ar: "#إعلان رنّ الجرس وكانت القهوة باردة وجاهزة. محضّرة بهيل حقيقي. #FirstCupLastGuest" } },
  { id: "p2", briefId: "zafrelle", creatorId: "maha", format: "stories", stage: "approved", due: "2027-01-19", client: "approved", caption: { en: "#ad Six cousins, one fridge shelf, no added sugar. Host mode on. #FirstCupLastGuest", ar: "#إعلان ستة من أبناء العم ورفّ واحد في الثلاجة، بدون سكر مضاف. #FirstCupLastGuest" } },
  { id: "p3", briefId: "zafrelle", creatorId: "shaikha", format: "stories", stage: "review", due: "2027-01-22", client: "waiting", caption: { en: "#ad Dates on the table, cans in the ice bucket, friends at the door. #FirstCupLastGuest", ar: "#إعلان التمر على الطاولة والقهوة في الثلج والأصدقاء على الباب. #FirstCupLastGuest" } },
  { id: "p4", briefId: "zafrelle", creatorId: "faris", format: "short", stage: "review", due: "2027-01-24", client: "waiting", caption: { en: "The best coffee in the market, and it helps you lose weight! #FirstCupLastGuest", ar: "أفضل قهوة في السوق، وتساعد على إنقاص الوزن! #FirstCupLastGuest" } },
  { id: "p5", briefId: "zafrelle", creatorId: "nabil", format: "short", stage: "production", due: "2027-01-28", client: "waiting", caption: "" },
  { id: "p6", briefId: "zafrelle", creatorId: "layan", format: "stories", stage: "production", due: "2027-01-30", client: "waiting", caption: "" },
  { id: "p7", briefId: "zafrelle", creatorId: "tariq", format: "short", stage: "shortlist", due: "2027-02-02", client: "waiting", caption: "" },
  { id: "p8", briefId: "zafrelle", creatorId: "dalia", format: "photo", stage: "brief", due: "2027-02-05", client: "waiting", caption: "" },
  { id: "p9", briefId: "nuvabri", creatorId: "noura", format: "short", stage: "review", due: "2027-01-26", client: "waiting", caption: { en: "#ad Two weeks, no filter. Feels light under makeup. #SkinNotFilter", ar: "#إعلان أسبوعان بلا فلتر. خفيف تحت المكياج. #SkinNotFilter" } },
  { id: "p10", briefId: "nuvabri", creatorId: "abeer", format: "long", stage: "production", due: "2027-02-01", client: "waiting", caption: "" },
  { id: "p11", briefId: "nuvabri", creatorId: "rima", format: "short", stage: "brief", due: "2027-02-06", client: "waiting", caption: "" },
  { id: "p12", briefId: "velqor", creatorId: "omar", format: "long", stage: "production", due: "2027-02-08", client: "waiting", caption: "" },
  { id: "p13", briefId: "velqor", creatorId: "dev", format: "long", stage: "shortlist", due: "2027-02-12", client: "waiting", caption: "" },
];
