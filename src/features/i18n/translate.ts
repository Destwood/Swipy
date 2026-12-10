import { DEFAULT_LOCALE, type Locale } from "./config";
import { dictionaries, type MessageKey } from "./dictionaries";

export type TranslateParams = Record<string, string | number>;

export type Translate = (key: MessageKey, params?: TranslateParams) => string;

const PLURAL_SUFFIX = ["zero", "one", "two", "few", "many", "other"] as const;

function lookup(locale: Locale, key: string): string | undefined {
  let node: unknown = dictionaries[locale];
  for (const part of key.split(".")) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

function resolveMessage(
  locale: Locale,
  key: string,
  params?: TranslateParams,
): string | undefined {
  if (params && typeof params.count === "number") {
    const category = new Intl.PluralRules(locale).select(params.count);
    const plural =
      lookup(locale, `${key}_${category}`) ??
      lookup(locale, `${key}_other`);
    if (plural !== undefined) return plural;
  }
  return lookup(locale, key);
}

export function interpolate(message: string, params?: TranslateParams): string {
  if (!params) return message;
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function translate(
  locale: Locale,
  key: MessageKey,
  params?: TranslateParams,
): string {
  const message =
    resolveMessage(locale, key, params) ??
    resolveMessage(DEFAULT_LOCALE, key, params) ??
    key;
  return interpolate(message, params);
}

export function createTranslator(locale: Locale): Translate {
  return (key, params) => translate(locale, key, params);
}

export { PLURAL_SUFFIX };
