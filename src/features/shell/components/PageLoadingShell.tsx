"use client";

import { useT } from "@/features/i18n";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import styles from "./PageLoadingShell.module.css";

type Props = {
  message?: string;
};

export function PageLoadingShell({ message }: Props) {
  const t = useT();
  return (
    <div className={styles.root}>
      <AppTopBar />
      <div className={styles.loading}>{message ?? t("common.loading")}</div>
    </div>
  );
}
