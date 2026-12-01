import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ptBR from "../../messages/pt-BR.json";

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [k, v] of flatten(value, path)) out.set(k, v);
  }
  return out;
}

/** ICU arguments used by a message: `{seconds, plural, …}` and `{page}` give "seconds", "page". */
function argumentsOf(message: string): string[] {
  return [...message.matchAll(/\{\s*([a-zA-Z0-9_]+)\s*[,}]/g)].map((m) => m[1] as string).sort();
}

const pt = flatten(ptBR);
const english = flatten(en);

// ADR 0010: every UI string exists in both languages; CI fails otherwise.
describe("messages", () => {
  it("pt-BR and en have exactly the same keys", () => {
    expect([...english.keys()].sort()).toEqual([...pt.keys()].sort());
  });

  it.each([...pt.keys()])("%s uses the same arguments in both languages", (key) => {
    expect(argumentsOf(english.get(key) ?? "")).toEqual(argumentsOf(pt.get(key) ?? ""));
  });

  it("never leaves a message empty", () => {
    for (const [key, value] of [...pt, ...english]) expect(value.trim(), key).not.toBe("");
  });

  it("uses U+2212, not a hyphen, wherever a message shows a minus sign", () => {
    for (const value of [...pt.values(), ...english.values()])
      expect(value).not.toMatch(/-R\$|-\$/);
  });
});
