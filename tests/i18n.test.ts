import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Tree = Record<string, unknown>;
const leaves = (node: unknown, path = ""): [string, unknown][] =>
  node && typeof node === "object"
    ? Object.entries(node as Tree).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k))
    : [[path, node]];

const files = readdirSync("src/i18n/messages");

describe.each(files)("messages in %s", async (file) => {
  const mod = (await import(`../src/i18n/messages/${file.replace(/\.ts$/, "")}.ts`)) as Record<string, { en: Tree; ar: Tree }>;
  for (const [name, messages] of Object.entries(mod)) {
    it(`${name} has the same keys in both languages and nothing blank`, () => {
      const en = leaves(messages.en);
      const ar = leaves(messages.ar);
      expect(ar.map(([k]) => k).sort()).toEqual(en.map(([k]) => k).sort());
      for (const [key, value] of [...en, ...ar]) if (typeof value === "string") expect(value.trim(), key).not.toBe("");
    });
  }
});
