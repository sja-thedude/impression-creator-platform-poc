import { describe, expect, it } from "vitest";
import { MAX_PIECE, parseRange } from "@/lib/byte-range";

describe("video byte ranges", () => {
  const size = 10_000_000;
  it("reads normal, open-ended and suffix ranges", () => {
    expect(parseRange("bytes=0-1", size)).toEqual({ start: 0, end: 1 });
    expect(parseRange("bytes=100-", size)).toEqual({ start: 100, end: 100 + MAX_PIECE - 1 });
    expect(parseRange("bytes=9999990-", size)).toEqual({ start: 9_999_990, end: size - 1 });
    expect(parseRange("bytes=-500", size)).toEqual({ start: size - 500, end: size - 1 });
    expect(parseRange("bytes=5-99999999", size)).toEqual({ start: 5, end: size - 1 });
  });
  it("ignores missing or unusual headers and rejects impossible ones", () => {
    for (const h of [null, "", "bytes=-", "items=0-1", "bytes=0-1,5-6"]) expect(parseRange(h, size)).toBeNull();
    for (const h of [`bytes=${size}-`, "bytes=9-3", "bytes=-0"]) expect(parseRange(h, size)).toBe("invalid");
  });
});
