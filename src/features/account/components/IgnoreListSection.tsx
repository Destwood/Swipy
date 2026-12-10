"use client";

import Link from "next/link";
import { useT } from "@/features/i18n";
import { genreDisplayLabel } from "@/features/games/lib/genre-label";
import { FilterChip } from "@/shared/ui/FilterChip";
import {
  IGNORE_GENRE_OPTIONS,
  IGNORE_PLATFORM_OPTIONS,
} from "@/features/games/lib/ignore-list";
import { useIgnoreList } from "@/features/games/lib/use-ignore-list";
import styles from "./IgnoreListSection.module.css";

export function IgnoreListSection() {
  const t = useT();
  const ignore = useIgnoreList();

  return (
    <div className={styles.root}>
      <p className={styles.hint}>
        {t("account.ignored.hint")}
      </p>
      <Link href="/account/ignored" className={styles.gamesLink}>
        {t("account.ignored.title")}
      </Link>

      <p className={styles.groupLabel}>{t("account.ignored.genres")}</p>
      <div className={styles.chips}>
        {IGNORE_GENRE_OPTIONS.map((genre) => (
          <FilterChip
            key={genre}
            tone="danger"
            active={ignore.genres.includes(genre)}
            onClick={() => ignore.toggleGenre(genre)}
          >
            {genreDisplayLabel(t, genre)}
          </FilterChip>
        ))}
      </div>

      <p className={styles.groupLabel}>{t("account.ignored.platforms")}</p>
      <div className={styles.chips}>
        {IGNORE_PLATFORM_OPTIONS.map((platform) => (
          <FilterChip
            key={platform}
            tone="danger"
            active={ignore.platforms.includes(platform)}
            onClick={() => ignore.togglePlatform(platform)}
          >
            {platform}
          </FilterChip>
        ))}
      </div>
    </div>
  );
}
