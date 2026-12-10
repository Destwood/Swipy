"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Deck } from "@/features/decks/data/decks";
import { localizeDeck } from "@/features/decks/lib/deck-label";
import { genreDisplayLabel } from "@/features/games/lib/genre-label";
import { useT } from "@/features/i18n";
import { deleteDeck, getDeckById, isUserDeck } from "@/features/decks/lib/deck-store";
import type { Game } from "@/features/games/data/games";
import {
  ensureSeedLibrary,
  ensureGamesInLibrary,
  hydrateSeedGamesFromIgdb,
} from "@/features/games/lib/game-library";
import { FadeIn } from "@/shared/ui/FadeIn";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { toast } from "@/shared/ui/toast";
import { UseInSessionDialog } from "@/features/session/components/UseInSessionDialog";
import { GamePriceBadge } from "@/features/games/components/GamePriceBadge";
import { MetacriticBadge } from "@/features/games/components/MetacriticBadge";
import { SteamGameTile } from "@/features/games/components/SteamGameTile";
import { gameCoverSrc } from "@/features/games/lib/igdb/image";
import styles from "./DeckDetail.module.css";

type Props = {
  deckId: string;
};

function GamesSkeleton({ count }: { count: number }) {
  const t = useT();
  return (
    <ul
      className={styles.grid}
      aria-busy="true"
      aria-label={t("decks.loadingGamesAria")}
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={`sk-${i}`} className={styles.skeletonTile} aria-hidden>
          <div className={`${styles.skeletonCover} sw-shimmer`} />
          <div className={styles.tileBody}>
            <div className={`${styles.skeletonTitle} sw-shimmer`} />
            <div className={`${styles.skeletonMeta} sw-shimmer`} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DeckDetail({ deckId }: Props) {
  const t = useT();
  const router = useRouter();
  const [rawDeck, setDeck] = useState<Deck | null | undefined>(undefined);
  const [games, setGames] = useState<Game[]>([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [useOpen, setUseOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDeck(undefined);
    setGames([]);
    setGamesLoading(true);

    void (async () => {
      await hydrateSeedGamesFromIgdb();
      if (cancelled) return;
      ensureSeedLibrary();
      const found = await getDeckById(deckId);
      if (cancelled) return;

      if (!found) {
        setDeck(null);
        setGames([]);
        setGamesLoading(false);
        return;
      }

      setDeck(found);
      const loaded = await ensureGamesInLibrary(found.gameIds);
      if (cancelled) return;
      setGames(loaded);
      setGamesLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [deckId]);

  const deck = rawDeck ? localizeDeck(t, rawDeck) : rawDeck;

  async function onConfirmDelete() {
    if (!deck) return;
    try {
      if (!(await deleteDeck(deck.id))) {
        toast(t("decks.deleteFailed"));
        return;
      }
      setConfirmOpen(false);
      router.push("/decks");
    } catch (err) {
      toast(err instanceof Error ? err.message : t("decks.deleteFailed"));
    }
  }

  if (deck === undefined) {
    return (
      <div className={styles.page}>
        <Link href="/decks" className={styles.backLink}>
          {t("decks.backToDecks")}
        </Link>
        <div className={styles.header}>
          <div className={styles.headerText}>
            <div className={`${styles.skeletonHeading} sw-shimmer`} />
            <div className={`${styles.skeletonSub} sw-shimmer`} />
          </div>
        </div>
        <h2 className={styles.sectionTitle}>{t("decks.gamesInDeck")}</h2>
        <GamesSkeleton count={16} />
      </div>
    );
  }

  if (!deck) {
    return (
      <div className={styles.page}>
        <Link href="/decks" className={styles.backLink}>
          {t("decks.backToDecks")}
        </Link>
        <div className={styles.missing}>
          <h1 className={styles.missingTitle}>{t("decks.notFound")}</h1>
          <p className={styles.missingText}>
            {t("decks.notFoundHint")}
          </p>
          <Button href="/decks" variant={ButtonVariant.Dark} size={ButtonSize.Sm}>
            {t("decks.backToDecksButton")}
          </Button>
        </div>
      </div>
    );
  }

  const skeletonCount = Math.min(24, Math.max(8, deck.gameIds.length || 12));

  return (
    <div className={styles.page}>
      <Link href="/decks" className={styles.backLink}>
        {t("decks.backToDecks")}
      </Link>

      <header className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{deck.name}</h1>
          <p className={styles.meta}>
            {t("decks.games", { count: deck.gameIds.length })}
            {isUserDeck(deck)
              ? ` · ${t("decks.custom")}`
              : ` · ${t("decks.seed")}`}
          </p>
          {deck.description ? (
            <p className={styles.description}>{deck.description}</p>
          ) : null}
        </div>
        <div className={styles.actions}>
          <Button
            type="button"
            onClick={() => setUseOpen(true)}
            variant={ButtonVariant.Accent}
            size={ButtonSize.Sm}
          >
            {t("decks.useInSession")}
          </Button>
          <Button
            href={`/decks/${encodeURIComponent(deck.id)}/edit`}
            variant={ButtonVariant.Dark}
            size={ButtonSize.Sm}
          >
            {t("decks.edit")}
          </Button>
          <Button
            type="button"
            onClick={() => setConfirmOpen(true)}
            variant={ButtonVariant.Danger}
            size={ButtonSize.Sm}
          >
            {t("decks.delete")}
          </Button>
        </div>
      </header>

      <ConfirmDialog
        open={confirmOpen}
        title={t("decks.deleteTitle", { name: deck.name })}
        description={t("decks.deleteDescription")}
        confirmLabel={t("decks.delete")}
        cancelLabel={t("common.cancel")}
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onConfirmDelete}
      />
      <UseInSessionDialog
        open={useOpen}
        deckId={deck.id}
        deckName={deck.name}
        onClose={() => setUseOpen(false)}
      />

      <h2 className={styles.sectionTitle}>{t("decks.gamesInDeck")}</h2>

      {gamesLoading ? (
        <GamesSkeleton count={skeletonCount} />
      ) : games.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>{t("decks.noGamesTitle")}</p>
          <p className={styles.emptyText}>
            {t("decks.noGamesHint")}
          </p>
          <Button
            href={`/decks/${encodeURIComponent(deck.id)}/edit`}
            variant={ButtonVariant.Dark}
            size={ButtonSize.Sm}
          >
            {t("decks.editDeck")}
          </Button>
        </div>
      ) : (
        <ul className={styles.grid}>
          {games.map((game, i) => (
            <FadeIn key={game.id} as="li" delayMs={Math.min(i, 16) * 28}>
              <SteamGameTile game={game} className={styles.tile}>
                <div className={styles.coverWrap}>
                  <Image
                    src={gameCoverSrc(game.image, "tile")}
                    alt=""
                    fill
                    className={styles.coverImage}
                    sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 16vw, 12vw"
                    unoptimized={
                      game.image.includes("igdb") || game.image.includes("rawg")
                    }
                  />
                  {game.metacritic != null ? (
                    <MetacriticBadge score={game.metacritic} />
                  ) : null}
                </div>
                <div className={styles.tileBody}>
                  <h3 className={styles.gameTitle}>{game.title}</h3>
                  <div className={styles.metaRow}>
                    <p className={styles.gameMeta}>
                      {game.year || "—"}
                      {game.genres[0]
                        ? ` · ${genreDisplayLabel(t, game.genres[0])}`
                        : ""}
                    </p>
                    <GamePriceBadge appId={game.steamAppId} size="xs" />
                  </div>
                </div>
              </SteamGameTile>
            </FadeIn>
          ))}
        </ul>
      )}
    </div>
  );
}
