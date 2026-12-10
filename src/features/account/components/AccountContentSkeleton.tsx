"use client";

import { useT } from "@/features/i18n";
import styles from "./AccountShell.module.css";
import sk from "./AccountContentSkeleton.module.css";

export function AccountContentSkeleton() {
  const t = useT();
  return (
    <div className={styles.body} aria-busy="true" aria-label={t("account.loading")}>
      <div className={styles.panel}>
        <div className={`${sk.panelTitle} sw-shimmer`} />
        <div className={styles.identity}>
          <div className={`${styles.avatar} ${sk.avatar} sw-shimmer`} />
          <div className={styles.identityText}>
            <div className={`${sk.name} sw-shimmer`} />
            <div className={`${sk.email} sw-shimmer`} />
          </div>
        </div>
        <div className={`${sk.button} sw-shimmer`} />
      </div>
      <div className={styles.panel}>
        <div className={`${sk.line} sw-shimmer`} />
        <div className={`${sk.lineShort} sw-shimmer`} />
      </div>
    </div>
  );
}
