/** Longest piece sent for an open-ended request such as "bytes=0-". Players ask again for the rest. */
export const MAX_PIECE = 2 * 1024 * 1024;

/** Reads a single Range header. Returns null when there is none to honour, or "invalid" when it cannot be met. */
export function parseRange(header: string | null, size: number): { start: number; end: number } | null | "invalid" {
  const found = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!found || (!found[1] && !found[2])) return null;
  const [, from, to] = found;
  if (!from) return Number(to) === 0 ? "invalid" : { start: Math.max(0, size - Number(to)), end: size - 1 };
  const start = Number(from);
  if (start >= size || (to && Number(to) < start)) return "invalid";
  return { start, end: Math.min(size - 1, to ? Number(to) : start + MAX_PIECE - 1) };
}
