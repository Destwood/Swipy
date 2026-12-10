"use client";

import UndoIcon from "@/assets/icons/undo.svg";
import { useT } from "@/features/i18n";
import styles from "./SessionDeckClient.module.css";

type Props = {
  disabled?: boolean;
  onUndo: () => void;
};

export function SwipeUndoChip({ disabled = false, onUndo }: Props) {
  const t = useT();
  return (
    <button
      type="button"
      className={styles.chromeChip}
      disabled={disabled}
      onClick={onUndo}
    >
      <UndoIcon className={styles.chipGlyph} aria-hidden />
      {t("swipe.previous")}
    </button>
  );
}
