import { describe, expect, it, vi } from "vitest";
import { readJson, sampleDraft, sanitiseDraft } from "@/lib/ai/brief-draft";
import { LIMITS } from "@/lib/ai/limits";
import { readReply, runTask, type AiEnv } from "@/lib/ai/run";
import { validateRequest } from "@/lib/ai/validate";

const idea = "Launch a cardamom coffee in Dubai with AED 60,000";
const request = { task: "brief", locale: "en", idea } as const;
const allow = { limit: async () => ({ success: true }) };
const deny = { limit: async () => ({ success: false }) };
const good = JSON.stringify({ campaign: "First Pour", product: "Coffee", niches: ["food"], budget: 60000 });
const env = (over: Partial<AiEnv> = {}): AiEnv => ({ AI: { run: vi.fn(async () => ({ response: good })) }, AI_VISITOR_LIMIT: allow, AI_SHARED_LIMIT: allow, ...over });

describe("request validation", () => {
  it("accepts a normal idea", () => expect(validateRequest(JSON.stringify(request)).ok).toBe(true));
  it("rejects ideas over the limit", () => {
    expect(validateRequest(JSON.stringify({ ...request, idea: "a".repeat(LIMITS.idea + 1) }))).toMatchObject({ ok: false, status: 413 });
  });
  it("rejects oversized bodies, bad JSON, short ideas and unknown tasks", () => {
    expect(validateRequest("x".repeat(LIMITS.body + 1))).toMatchObject({ status: 413 });
    for (const raw of ["{", "[]", "null", JSON.stringify({ task: "nope" }), JSON.stringify({ ...request, idea: "hi" })]) {
      expect(validateRequest(raw)).toMatchObject({ ok: false, status: 400 });
    }
  });
});

describe("runTask", () => {
  it("returns the live answer when the model replies", async () => {
    const { status, reply } = await runTask(request, env(), "v");
    expect(status).toBe(200);
    expect(reply).toMatchObject({ source: "live", data: { campaign: "First Pour" } });
  });
  it("does not call the model once a visitor is over the limit", async () => {
    const e = env({ AI_VISITOR_LIMIT: deny });
    const { status, reply } = await runTask(request, e, "v");
    expect(status).toBe(429);
    expect(reply).toMatchObject({ source: "sample", reason: "busy" });
    expect(e.AI!.run).not.toHaveBeenCalled();
  });
  it("does not call the model when the shared limit is reached or limits are missing", async () => {
    for (const over of [{ AI_SHARED_LIMIT: deny }, { AI_VISITOR_LIMIT: undefined }]) {
      const e = env(over);
      expect((await runTask(request, e, "v")).reply.source).toBe("sample");
      expect(e.AI!.run).not.toHaveBeenCalled();
    }
  });
  it("falls back when the model fails, rambles or is switched off", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const cases = [
      env({ AI: { run: async () => { throw new Error("down"); } } }),
      env({ AI: { run: async () => ({ response: "Sorry, I cannot." }) } }),
      env({ AI_MODE: "off" }),
      {},
    ];
    for (const e of cases) expect((await runTask(request, e, "v")).reply).toMatchObject({ source: "sample", reason: "offline" });
  });
});

describe("model output", () => {
  it("reads both reply shapes", () => {
    expect(readReply({ response: " a " })).toBe("a");
    expect(readReply({ choices: [{ message: { content: "b" } }] })).toBe("b");
    expect(readReply(null)).toBe("");
  });
  it("finds JSON inside code fences", () => expect(readJson("Here:\n```json\n{\"a\":1}\n```")).toEqual({ a: 1 }));
  it("drops unknown codes and clamps numbers", () => {
    expect(sanitiseDraft({ niches: ["food", "weapons"], budget: 9e9, creatorsNeeded: 0, campaign: "<b>Hi</b>", extra: 1 })).toEqual({
      niches: ["food"], budget: 500000, creatorsNeeded: 1, campaign: "bHi/b",
    });
  });
  it("sample draft reads topic, market and budget in both languages", () => {
    expect(sampleDraft(idea, "en")).toMatchObject({ niches: ["food"], markets: ["uae"], budget: 60000, objective: "awareness" });
    expect(sampleDraft("إطلاق كريم بشرة جديد في الرياض بميزانية 40 ألف درهم", "ar")).toMatchObject({ niches: ["beauty"], markets: ["ksa"], budget: 40000 });
  });
});

describe("caption rewrite", () => {
  const brief = { brand: "Zafrelle", product: "Coffee", keyMessage: "Ready when guests are.", approvedClaims: [], bannedClaims: ["helps you lose weight"], hashtag: "#FirstCup" };
  const ask = { task: "rewrite", locale: "en", caption: "Guests loved it. It helps you lose weight.", brief } as const;
  const reply = (text: string) => runTask(ask, env({ AI: { run: async () => ({ response: text }) } }), "v");

  it("passes on a rewrite that follows the rules", async () => {
    expect((await reply('"#ad Guests loved it. #FirstCup"')).reply).toEqual({ source: "live", data: { caption: "#ad Guests loved it. #FirstCup" } });
  });
  it("throws away a rewrite that still breaks them", async () => {
    expect((await reply("Guests loved it, and it helps you lose weight! #FirstCup")).reply).toEqual({
      source: "sample", reason: "offline", data: { caption: "#ad Guests loved it. #FirstCup" },
    });
  });
  it("enforces the caption limit and cleans the brief", () => {
    expect(validateRequest(JSON.stringify({ ...ask, caption: "a".repeat(LIMITS.caption + 1) }))).toMatchObject({ status: 413 });
    const ok = validateRequest(JSON.stringify({ ...ask, brief: { brand: "<script>x", bannedClaims: Array(50).fill("a") } }));
    expect(ok).toMatchObject({ ok: true, request: { brief: { brand: "scriptx", bannedClaims: ["a", "a", "a", "a"], hashtag: "" } } });
  });
});
