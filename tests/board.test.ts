import { describe, expect, it } from "vitest";
import { blockFor, checkPost, moved, type Post } from "@/lib/board";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { creatorById } from "@/lib/data/creators";
import { SAMPLE_POSTS } from "@/lib/data/posts";

const brief = SAMPLE_BRIEFS[0];
const post = (over: Partial<Post>): Post => ({ ...SAMPLE_POSTS.find((p) => p.id === "p3")!, ...over });

describe("war room rules", () => {
  it("needs a caption before review", () => {
    expect(blockFor(post({ stage: "production", caption: "" }), "review", brief)).toBe("needs_caption");
    expect(blockFor(post({ stage: "brief", caption: "" }), "production", brief)).toBeNull();
  });
  it("stops content that fails the check, even with client approval", () => {
    const risky = post({ caption: "Not an ad! It helps you lose weight.", client: "approved" });
    expect(blockFor(risky, "approved", brief)).toBe("check_failed");
    expect(blockFor(risky, "published", brief)).toBe("check_failed");
  });
  it("needs the client before approval or publishing", () => {
    expect(blockFor(post({}), "published", brief)).toBe("needs_client");
    expect(blockFor(post({ client: "changes" }), "approved", brief)).toBe("needs_client");
    expect(blockFor(post({ client: "approved" }), "published", brief)).toBeNull();
  });
  it("always lets work move back, and asks for approval again", () => {
    const done = post({ stage: "published", client: "approved" });
    expect(blockFor(done, "production", brief)).toBeNull();
    expect(moved(done, "production")).toMatchObject({ stage: "production", client: "waiting" });
    expect(moved(done, "approved").client).toBe("approved");
  });
  it("judges a bilingual post by its weaker version", () => {
    expect(checkPost(post({ caption: { en: "#ad Fine. #FirstCupLastGuest", ar: "قهوة رائعة #FirstCupLastGuest" } }), brief)?.verdict).toBe("stop");
  });
  it("ships sample posts that obey the rules", () => {
    for (const p of SAMPLE_POSTS) {
      const b = SAMPLE_BRIEFS.find((x) => x.id === p.briefId)!;
      expect(creatorById(p.creatorId), p.id).toBeDefined();
      expect(p.due >= b.startDate && p.due <= b.endDate, p.id).toBe(true);
      if (p.stage === "approved" || p.stage === "published") expect(blockFor({ ...p, stage: "brief" }, p.stage, b), p.id).toBeNull();
    }
    expect(checkPost(SAMPLE_POSTS.find((p) => p.id === "p4")!, brief)?.verdict).toBe("stop");
  });
});
