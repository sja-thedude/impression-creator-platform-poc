import type { Tier } from "@/lib/types";

export const tierOf = (followers: number): Tier =>
  followers < 25_000 ? "nano" : followers < 100_000 ? "micro" : followers < 400_000 ? "mid" : "macro";
