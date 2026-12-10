"use client";

import { LOCALES, LOCALE_LABELS } from "./config";
import { useLocale, useT } from "./I18nProvider";
import styles from "./LanguageSwitcher.module.css";

export function LanguageSwitcher() {
  const t = useT();
  const { locale, setLocale } = useLocale();

  return (
    <div className={styles.root} role="group" aria-label={t("language.label")}>
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            className={`${styles.option}${active ? ` ${styles.active}` : ""}`}
            aria-pressed={active}
            aria-label={LOCALE_LABELS[code].name}
            title={LOCALE_LABELS[code].name}
            onClick={() => setLocale(code)}
          >
            {LOCALE_LABELS[code].short}
          </button>
        );
      })}
    </div>
  );
}
