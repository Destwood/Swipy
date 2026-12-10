"use client";

import { useT } from "@/features/i18n";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import styles from "./SwipeDeckPageSkeleton.module.css";

export function SwipeDeckCardSkeleton() {
  const t = useT();
  return (
    <div className={styles.cardArea} aria-busy="true" aria-label={t("decks.loadingGamesAria")}>
      <div className={`${styles.card} sw-shimmer`}>
        <div className={styles.cardMeta}>
          <div className={`${styles.cardTitle} sw-shimmer`} />
          <div className={styles.cardTags}>
            <div className={`${styles.cardTag} sw-shimmer`} />
            <div className={`${styles.cardTag} sw-shimmer`} />
          </div>
        </div>
      </div>
      <div className={`${styles.hint} sw-shimmer`} />
    </div>
  );
}

export function SwipeDeckPageSkeleton() {
  const t = useT();
  return (
    <div className={styles.root} aria-busy="true" aria-label={t("lobby.loadingDeck")}>
      <AppTopBar />
      <div className={styles.stage}>
        <div className={styles.chrome}>
          <div className={`${styles.chip} ${styles.chipWide} sw-shimmer`} />
          <div className={`${styles.chip} ${styles.chipNarrow} sw-shimmer`} />
        </div>
        <div className={`${styles.card} sw-shimmer`}>
          <div className={styles.cardMeta}>
            <div className={`${styles.cardTitle} sw-shimmer`} />
            <div className={styles.cardTags}>
              <div className={`${styles.cardTag} sw-shimmer`} />
              <div className={`${styles.cardTag} sw-shimmer`} />
            </div>
          </div>
        </div>
        <div className={`${styles.hint} sw-shimmer`} />
      </div>
    </div>
  );
}
