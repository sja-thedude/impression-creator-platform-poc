import { describe, expect, it } from "vitest";
import { checkContent, normalise, sampleRewrite, VISIBLE_CHARS, type IssueCode } from "@/lib/content-check";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";

const [coffee, skin, audio] = SAMPLE_BRIEFS;
const codes = (text: string, brief = coffee) => checkContent(text, brief).issues.map((i) => i.code);
const TAG = "#FirstCupLastGuest";

describe("ad disclosure", () => {
  it.each([
    `#ad My first cup of the day ${TAG}`,
    `Paid partnership with Zafrelle. So good ${TAG}`,
    `Ad: guests are coming ${TAG}`,
    `Sponsored by Zafrelle ${TAG}`,
    `#إعلان قهوتي الباردة جاهزة ${TAG}`,
    `شراكة مدفوعة مع زفريل ${TAG}`,
    `إعلان: قهوتي جاهزة ${TAG}`,
  ])("accepts a clear label: %s", (text) => expect(checkContent(text, coffee)).toMatchObject({ verdict: "clear", disclosed: true, issues: [] }));

  it.each([
    [`My new favourite coffee ${TAG}`, "disclosure_missing"],
    [`I made a salad and added coffee ${TAG}`, "disclosure_missing"],
    [`#adventure with coffee ${TAG}`, "disclosure_missing"],
    [`قهوتي المفضلة ${TAG}`, "disclosure_missing"],
    [`#collab coffee time ${TAG}`, "disclosure_vague"],
    [`Thanks to Zafrelle for the cans ${TAG}`, "disclosure_vague"],
    [`بالتعاون مع زفريل ${TAG}`, "disclosure_vague"],
    [`This is not an ad, I just love it ${TAG}`, "disclosure_denied"],
    [`#notanad love this ${TAG}`, "disclosure_denied"],
    [`هذا ليس إعلان، أحبها فعلًا ${TAG}`, "disclosure_denied"],
  ] as [string, IssueCode][])("stops %s", (text, code) => {
    const result = checkContent(text, coffee);
    expect(result.issues.map((i) => i.code)).toContain(code);
    expect(result).toMatchObject({ verdict: "stop", disclosed: false });
  });

  it("asks for the label to move up when it sits below the fold", () => {
    const result = checkContent(`${"Coffee on the terrace with friends. ".repeat(5)}#ad ${TAG}`, coffee);
    expect(result).toMatchObject({ verdict: "fix", disclosed: true });
    expect(result.issues[0].code).toBe("disclosure_buried");
    expect(result.issues[0].span![0]).toBeGreaterThanOrEqual(VISIBLE_CHARS);
  });
});

describe("claims", () => {
  it("catches banned claims from the brief, including small changes in wording", () => {
    for (const text of ["helps you lose weight", "It HELPED you lose   weight!", "healthier than tea"]) expect(codes(`#ad ${text} ${TAG}`)).toContain("banned_claim");
    expect(codes(`#إعلان هذه القهوة تساعد على إنقاص الوزن ${TAG}`)).toContain("banned_claim");
    expect(codes("#إعلان كريم يعالجُ حبّ الشباب #SkinNotFilter", skin)).toContain("banned_claim");
  });

  it("allows claims the brief approves, even when they contain a number", () => {
    expect(codes("#ad Up to 9 hours on one charge. Sweat resistant. #HearTheRoom", audio)).toEqual([]);
    expect(codes("#ad It runs for 20 hours #HearTheRoom", audio)).toEqual(["unapproved_number"]);
    expect(codes("#إعلان بدون سكر مضاف ومحضّرة بهيل حقيقي " + TAG)).toEqual([]);
  });

  it("flags health and absolute claims that the brief never mentions", () => {
    expect(codes(`#ad Clinically proven energy ${TAG}`)).toContain("health_claim");
    expect(codes(`#ad The best in the world, guaranteed ${TAG}`)).toContain("absolute_claim");
    expect(codes(`#إعلان نتيجة مضمونة ${TAG}`)).toContain("absolute_claim");
  });

  it("flags offers and percentages the brief did not approve", () => {
    expect(codes(`#ad 30% off today ${TAG}`)).toContain("unapproved_number");
    expect(codes(`#ad Only AED 12 dirhams ${TAG}`)).toContain("unapproved_number");
    expect(codes(`#إعلان خصم ٣٠٪ ${TAG}`)).toContain("unapproved_number");
    expect(codes(`#ad I poured 2 cans for us ${TAG}`)).toEqual([]);
  });

  it("does not trip on harmless words", () => {
    expect(codes(`#ad A treat for guests, best enjoyed cold, secure lid ${TAG}`)).toEqual([]);
  });

  it("reports one stretch of text once", () => {
    expect(codes(`#ad It helps you lose weight ${TAG}`)).toEqual(["banned_claim"]);
  });

  it("notices another brand and a missing hashtag", () => {
    expect(checkContent(`#ad Better than Velqor Audio ${TAG}`, coffee, ["Velqor Audio"]).issues.map((i) => i.code)).toEqual(["off_topic_brand"]);
    expect(codes("#ad Coffee time")).toEqual(["hashtag_missing"]);
    expect(codes("#ad Coffee #FirstCupLastGuests")).toEqual(["hashtag_missing"]);
  });
});

describe("highlights", () => {
  it("point at the exact words, even with emoji and vowel marks", () => {
    const text = `#ad ☕️🎉 It helps you lose weight now ${TAG}`;
    expect(checkContent(text, coffee).issues[0].quote).toBe("helps you lose weight");
    const ar = "#إعلان كريم يُعالِجُ حبّ الشباب #SkinNotFilter";
    expect(checkContent(ar, skin).issues[0].quote).toBe("يُعالِجُ حبّ الشباب");
  });
  it("maps normalised text back to the original", () => {
    const { text, at } = normalise("إعلانٌ 🎉 ٣");
    expect(text).toBe("اعلان 🎉 3");
    expect(at).toHaveLength(text.length + 1);
  });
});

describe("sample rewrite", () => {
  it.each([
    ["This is not an ad. My guests loved it! It helps you lose weight.", coffee],
    ["Best in the world. 50% off today.", coffee],
    ["كريم خفيف تحت المكياج. يعالج حب الشباب!", skin],
    ["", audio],
  ] as const)("always passes the check: %s", (text, brief) => {
    expect(checkContent(sampleRewrite(text, brief), brief).verdict).toBe("clear");
  });
  it("keeps the sentences that were fine", () => {
    expect(sampleRewrite("My guests loved it! It helps you lose weight.", coffee)).toBe(`#ad My guests loved it! ${TAG}`);
  });
});
