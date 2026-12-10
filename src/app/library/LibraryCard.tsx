"use client";

import Image from "next/image";
import CheckIcon from "@/assets/icons/check.svg";
import { GameFavoriteButton } from "@/features/games/components/GameFavoriteButton";
import { GameHoverPreview } from "@/features/games/components/GameHoverPreview";
import { useT } from "@/features/i18n";
import type { Game } from "@/features/games/data/games";
import { gameCoverSrc } from "@/features/games/lib/igdb/image";
import { openSteamStore } from "@/features/games/lib/steam";
import { useSteamPrices } from "@/features/games/lib/use-steam-prices";
import { HoverLift } from "@/shared/ui/HoverLift";
import styles from "./page.module.css";

function PriceOverlay({ appId }: { appId?: string }) {
  const t = useT();
  const prices = useSteamPrices(appId ? [appId] : []);
  const price = appId ? (prices[appId] ?? null) : null;
  if (!price) return null;

  if (price.free) {
    return <span className={`${styles.price} ${styles.priceFree}`}>
        {t("game.free")}
      </span>;
  }

  const discounted = price.discountPercent > 0;
  return (
    <span className={styles.price}>
      {discounted ? (
        <span className={styles.priceDiscount}>−{price.discountPercent}%</span>
      ) : null}
      {discounted && price.originalFormatted ? (
        <span className={styles.priceOriginal}>{price.originalFormatted}</span>
      ) : null}
      <span className={styles.priceAmount}>{price.formatted}</span>
    </span>
  );
}

export function LibraryCard({
  game,
  priority,
  selection,
}: {
  game: Game;
  priority: boolean;
  selection?: { selected: boolean; onToggle: () => void };
}) {
  const t = useT();
  const hasArtTitle = game.id.startsWith("steam-");
  const appId = game.steamAppId;

  const content = (
    <>
      <Image
        src={gameCoverSrc(game.image, "tile")}
        alt=""
        fill
        className={styles.coverImage}
        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 16vw, 12vw"
        priority={priority}
        unoptimized={game.image.includes("igdb") || game.image.includes("rawg")}
      />
      {hasArtTitle ? (
        <span className={styles.srOnly}>{game.title}</span>
      ) : (
        <span className={styles.caption}>
          <span className={styles.captionTitle}>{game.title}</span>
          {game.year ? (
            <span className={styles.captionMeta}>{game.year}</span>
          ) : null}
        </span>
      )}
      <span className={styles.priceSlot}>
        <PriceOverlay appId={appId} />
      </span>
    </>
  );

  if (selection) {
    return (
      <HoverLift
        amount="sm"
        className={`${styles.card} ${selection.selected ? styles.cardSelected : ""}`}
      >
        <button
          type="button"
          className={styles.tile}
          aria-pressed={selection.selected}
          aria-label={t(
            selection.selected ? "game.deselect" : "game.select",
            { title: game.title },
          )}
          onClick={(event) => {
            if ((event.ctrlKey || event.metaKey) && appId) {
              event.preventDefault();
              openSteamStore(appId);
              return;
            }
            selection.onToggle();
          }}
        >
          {content}
          <span
            className={`${styles.check} ${selection.selected ? styles.checkOn : ""}`}
            aria-hidden
          >
            {selection.selected ? <CheckIcon className={styles.checkIcon} /> : null}
          </span>
        </button>
      </HoverLift>
    );
  }

  return (
    <GameHoverPreview game={game}>
      <HoverLift amount="sm" className={styles.card}>
        {appId ? (
          <button
            type="button"
            className={styles.tile}
            onClick={() => openSteamStore(appId)}
            aria-label={t("game.openGameInSteam", { title: game.title })}
          >
            {content}
          </button>
        ) : (
          <div className={styles.tile}>{content}</div>
        )}
        <GameFavoriteButton gameId={game.id} className={styles.favorite} />
      </HoverLift>
    </GameHoverPreview>
  );
}
