import { DEFAULT_LOCALE, resolveLocale, type Locale } from "./config";
import type { MessageKey } from "./dictionaries";
import { translate, type TranslateParams } from "./translate";

export function getClientLocale(): Locale {
  if (typeof document === "undefined") return DEFAULT_LOCALE;
  return resolveLocale(document.documentElement.lang);
}

export function tc(key: MessageKey, params?: TranslateParams): string {
  return translate(getClientLocale(), key, params);
}
