"use client";

import Image from "next/image";
import CloseIcon from "@/assets/icons/close.svg";
import { genreDisplayLabel } from "@/features/games/lib/genre-label";
import { useT } from "@/features/i18n";
import type { Game } from "@/features/games/data/games";
import { GamePriceBadge } from "./GamePriceBadge";
import { GenreTag } from "./GenreTag";
import styles from "./LikedRow.module.css";

type Props = {
  game: Game;
  onRemove?: () => void;
};

export function LikedRow({ game, onRemove }: Props) {
  const t = useT();
  return (
    <li className={styles.row}>
      <div className={styles.thumbnail}>
        <Image
          src={game.image}
          alt={t("game.coverAlt", { title: game.title })}
          fill
          className={styles.cover}
          sizes="72px"
          unoptimized={
            game.image.includes("igdb") || game.image.includes("rawg")
          }
        />
      </div>

      <div className={styles.content}>
        <span className={styles.title}>{game.title}</span>
        <div className={styles.metaRow}>
          {game.genres.filter(Boolean).map((g, i) => (
            <GenreTag
              key={g}
              label={genreDisplayLabel(t, g)}
              accent={i === 0}
            />
          ))}
          <span className={styles.developer}>
            {game.developer} · {game.year}
            {game.metacritic != null ? ` · ${t("game.metacriticShort", { score: game.metacritic })}` : ""}
          </span>
        </div>
      </div>

      <div className={styles.price}>
        <GamePriceBadge appId={game.steamAppId} size="sm" />
      </div>

      {onRemove ? (
        <button
          type="button"
          aria-label={t("game.removeFromFavorites", { title: game.title })}
          className={styles.removeButton}
          onClick={onRemove}
        >
          <CloseIcon className={styles.removeIcon} aria-hidden />
        </button>
      ) : null}
    </li>
  );
}
