import { describe, expect, it } from "vitest";
import { dictionaries } from "./dictionaries";
import { createTranslator, interpolate } from "./translate";
import { resolveLocale, isLocale, intlLocale } from "./config";

function flatten(node: unknown, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof node === "string") {
    out.set(prefix, node);
    return out;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      for (const [path, value] of flatten(v, prefix ? `${prefix}.${k}` : k)) {
        out.set(path, value);
      }
    }
  }
  return out;
}

const PLURAL = /_(zero|one|two|few|many|other)$/;
const base = (key: string) => key.replace(PLURAL, "");
const placeholders = (msg: string) =>
  [...msg.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const en = flatten(dictionaries.en);
const uk = flatten(dictionaries.uk);

describe("dictionaries", () => {
  it("have the same base keys in en and uk", () => {
    const enBase = new Set([...en.keys()].map(base));
    const ukBase = new Set([...uk.keys()].map(base));
    expect([...enBase].filter((k) => !ukBase.has(k))).toEqual([]);
    expect([...ukBase].filter((k) => !enBase.has(k))).toEqual([]);
  });

  it("have no empty messages", () => {
    for (const [key, value] of [...en, ...uk]) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("use the same placeholders in both languages", () => {
    for (const [key, value] of en) {
      const ukValue = uk.get(key) ?? uk.get(`${base(key)}_other`);
      if (ukValue === undefined) continue;
      expect(placeholders(ukValue), key).toEqual(placeholders(value));
    }
  });

  it("provide every Ukrainian plural form", () => {
    const bases = new Set(
      [...uk.keys()].filter((k) => PLURAL.test(k)).map(base),
    );
    for (const b of bases) {
      for (const form of ["one", "few", "many", "other"]) {
        expect(uk.has(`${b}_${form}`), `${b}_${form}`).toBe(true);
      }
    }
  });

  it("never contain Cyrillic letters outside Ukrainian in English", () => {
    for (const [key, value] of en) {
      expect(/[Ѐ-ӿ]/.test(value), key).toBe(false);
    }
  });

  it("do not use Russian-only letters in Ukrainian", () => {
    for (const [key, value] of uk) {
      expect(/[ыэёъ]/i.test(value), key).toBe(false);
    }
  });
});

describe("translate", () => {
  const en = createTranslator("en");
  const uk = createTranslator("uk");

  it("selects English plurals", () => {
    expect(en("results.games", { count: 1 })).toBe("1 game");
    expect(en("results.games", { count: 5 })).toBe("5 games");
  });

  it("selects Ukrainian plurals", () => {
    expect(uk("results.games", { count: 1 })).toMatch(/^1 /);
    const forms = new Set(
      [1, 2, 5, 21, 22, 25].map((count) => uk("results.games", { count })),
    );
    expect(forms.size).toBe(6);
    expect(uk("results.games", { count: 2 })).not.toBe(
      uk("results.games", { count: 5 }),
    );
  });

  it("interpolates params and keeps unknown placeholders", () => {
    expect(interpolate("Hi {name}, {x}", { name: "A" })).toBe("Hi A, {x}");
    expect(en("results.tier", { pct: 75 })).toBe("75% match");
  });

  it("falls back to the key for unknown messages", () => {
    expect(en("nope.missing" as never)).toBe("nope.missing");
  });
});

describe("locale config", () => {
  it("resolves unknown values to the default", () => {
    expect(resolveLocale("fr")).toBe("en");
    expect(resolveLocale(undefined)).toBe("en");
    expect(resolveLocale("uk")).toBe("uk");
    expect(isLocale("ru")).toBe(false);
    expect(intlLocale("uk")).toBe("uk-UA");
  });
});
