"use client";

import { useT } from "@/features/i18n";
import CopyIcon from "@/assets/icons/copy.svg";
import { toast } from "@/shared/ui/toast";
import styles from "./SessionCodeCopy.module.css";

type Props = {
  code: string;
  /** If set, clipboard gets this value while the UI still shows `code`. */
  copyValue?: string;
  label?: string;
  hint?: string;
  align?: "center" | "start";
  className?: string;
};

export function SessionCodeCopy({
  code,
  copyValue,
  label,
  hint,
  align = "center",
  className,
}: Props) {
  const t = useT();
  async function copy() {
    const value = copyValue?.trim() || code;
    try {
      await navigator.clipboard.writeText(value);
      toast(t("lobby.copied"));
    } catch {
      toast(t("lobby.copyFailed"));
    }
  }

  return (
    <div
      className={`${styles.root} ${align === "start" ? styles.alignStart : ""} ${className ?? ""}`}
    >
      {label === "" ? null : (
        <span className={styles.label}>{label ?? t("lobby.sessionCode")}</span>
      )}
      <button
        type="button"
        className={styles.well}
        onClick={() => void copy()}
        aria-label={t("lobby.copyCodeAria", { code })}
      >
        <span className={styles.copyAffordance} aria-hidden>
          <CopyIcon className={styles.copyIcon} />
        </span>
        <span className={styles.code}>{code}</span>
      </button>
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </div>
  );
}
