"use client";

import Image from "next/image";
import { useT } from "@/features/i18n";
import type { Game } from "@/features/games/data/games";
import styles from "./IgnoredRow.module.css";

type Props = {
  game: Game;
  onRestore: () => void;
};

export function IgnoredRow({ game, onRestore }: Props) {
  const t = useT();
  return (
    <li className={styles.row}>
      <div className={styles.thumbnail}>
        <Image
          src={game.image}
          alt=""
          fill
          className={styles.cover}
          sizes="48px"
          unoptimized={
            game.image.includes("igdb") || game.image.includes("rawg")
          }
        />
      </div>
      <span className={styles.title}>{game.title}</span>
      <button
        type="button"
        className={styles.remove}
        aria-label={t("game.removeFromIgnored", { title: game.title })}
        onClick={onRestore}
      >
        {t("game.remove")}
      </button>
    </li>
  );
}
