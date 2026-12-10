"use client";

import { localizeDeckName } from "@/features/decks/lib/deck-label";
import { useT } from "@/features/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthUser } from "@/features/auth/lib/use-auth-user";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { MatchResultsPageSkeleton } from "@/features/session/components/skeletons/MatchResultsPageSkeleton";
import type { Game } from "@/features/games/data/games";
import {
  ensureGamesInLibrary,
  getLibraryGamesByIds,
  hydrateSeedGamesFromIgdb,
} from "@/features/games/lib/game-library";
import { MatchGameRow } from "@/features/session/components/MatchGameRow";
import { ResultsPageToolbar } from "@/features/session/components/ResultsPageToolbar";
import {
  buildShareMatchesPayload,
  buildShareMatchesUrl,
  encodeShareMatchesToken,
} from "@/features/session/lib/share-matches";
import {
  convertSwipeHistoryToDeck,
  getSwipeHistoryEntry,
  purgeLegacySwipeHistoryStorage,
  saveSwipeHistoryEntry,
  type SwipeHistoryEntry,
} from "@/features/session/lib/swipe-history";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import { PageBackLink } from "@/shared/ui/PageBackLink";
import { toast } from "@/shared/ui/toast";
import styles from "./SessionMatchesClient.module.css";

export function InfiniteMatchesClient() {
  const t = useT();
  const router = useRouter();
  const { user } = useAuthUser();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");
  const [entry, setEntry] = useState<SwipeHistoryEntry | null>(null);
  const [liked, setLiked] = useState<Game[]>([]);
  const [rejected, setRejected] = useState<Game[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    purgeLegacySwipeHistoryStorage();
    async function load() {
      await hydrateSeedGamesFromIgdb();
      const row = sessionId ? await getSwipeHistoryEntry(sessionId) : null;
      setEntry(row ?? null);

      if (!row) {
        setReady(true);
        return;
      }

      const likedIds = row.votes
        .filter((vote) => vote.value === "like")
        .map((vote) => vote.gameId);
      const rejectedIds = row.votes
        .filter((vote) => vote.value === "dislike")
        .map((vote) => vote.gameId);

      const [likedGames, rejectedGames] = await Promise.all([
        ensureGamesInLibrary(likedIds).then((games) =>
          likedIds
            .map((id) => games.find((game) => game.id === id))
            .filter((game): game is Game => Boolean(game)),
        ),
        Promise.resolve(getLibraryGamesByIds(rejectedIds)),
      ]);

      setLiked(likedGames);
      setRejected(rejectedGames);
      setReady(true);
    }

    void load().catch(() => setReady(true));
  }, [sessionId]);

  async function handleSave() {
    if (!entry || entry.saved || busy) return;
    setBusy(true);
    setHint(null);
    try {
      await saveSwipeHistoryEntry(entry.id);
      setEntry({ ...entry, saved: true });
      setHint(t("results.saveHint"));
      toast(t("results.sessionSaved"));
    } catch (e) {
      setHint(e instanceof Error ? e.message : t("results.saveFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function handleShare() {
    if (!entry || shareBusy) return;
    if (liked.length === 0) {
      toast(t("results.shareNeedsLike"));
      return;
    }
    setShareBusy(true);
    try {
      const token = encodeShareMatchesToken(
        buildShareMatchesPayload({
          matches: liked,
          likeCounts: Object.fromEntries(liked.map((game) => [game.id, 1])),
          memberCount: 1,
        }),
      );
      await navigator.clipboard.writeText(
        buildShareMatchesUrl(window.location.origin, token),
      );
      toast(t("results.linkCopied"));
    } catch {
      toast(t("history.copyFailed"));
    } finally {
      setShareBusy(false);
    }
  }

  async function handleConvertToDeck() {
    if (!entry || busy) return;
    if (entry.deckId) {
      router.push(`/decks/${encodeURIComponent(entry.deckId)}`);
      return;
    }
    setBusy(true);
    setHint(null);
    try {
      const deck = await convertSwipeHistoryToDeck(entry.id);
      setEntry({ ...entry, saved: true, deckId: deck.id });
      toast(t("results.deckCreated"));
      router.push(`/decks/${encodeURIComponent(deck.id)}`);
    } catch (e) {
      setHint(e instanceof Error ? e.message : t("results.createDeckFailed"));
    } finally {
      setBusy(false);
    }
  }

  function renderGameList(
    games: Game[],
    variant: "compact" | "hero" = "compact",
    priceAlign: "foot" | "center" = "foot",
  ) {
    return (
      <ul className={variant === "hero" ? styles.heroList : styles.list}>
        {games.map((game, index) => (
          <MatchGameRow
            key={game.id}
            game={game}
            rank={index + 1}
            variant={variant}
            priceAlign={variant === "compact" ? priceAlign : "foot"}
          />
        ))}
      </ul>
    );
  }

  if (!ready) {
    return (
      <MatchResultsPageSkeleton
        backHref="/infinite"
        backLabel={t("results.backInfinite")}
        eyebrow={t("history.eyebrowInfinite")}
        title={t("results.title")}
        subtitle={t("results.subtitleLatest")}
      />
    );
  }

  const hasAny = liked.length > 0 || rejected.length > 0;
  const isPreview = entry?.preview === true;
  const isDeck = entry?.mode === "deck";

  return (
    <div className={styles.root}>
      <AppTopBar />

      <div className={styles.scroll}>
        <div className={styles.page}>
          <PageBackLink href={isDeck ? "/decks" : "/infinite"}>
            {isDeck ? t("results.backDecks") : t("results.backInfinite")}
          </PageBackLink>
          <div className={styles.headerRow}>
            <div className={styles.headerMain}>
              <p className={styles.eyebrow}>{isDeck ? t("results.eyebrowDeck") : t("history.eyebrowInfinite")}</p>
              <h1 className={styles.title}>{t("results.title")}</h1>
              <p className={styles.subtitle}>
                {entry
                  ? t("results.subtitleRun", {
                      label: localizeDeckName(t, entry.label),
                      count: entry.votes.length,
                    })
                  : t("results.subtitleLatest")}
              </p>
            </div>
            {entry && !isPreview ? (
              <ResultsPageToolbar
                onCopyLink={() => void handleShare()}
                menuItems={[
                  ...(liked.length > 0
                    ? [
                        {
                          label: busy ? t("results.creating") : t("results.transform"),
                          onClick: () => void handleConvertToDeck(),
                          disabled: busy,
                        },
                      ]
                    : []),
                  ...(entry.deckId
                    ? [
                        {
                          label: t("results.openDeck"),
                          href: `/decks/${encodeURIComponent(entry.deckId)}`,
                        },
                      ]
                    : []),
                  ...(!entry.saved
                    ? [
                        {
                          label: t("results.saveSession"),
                          onClick: () => void handleSave(),
                          disabled: busy,
                        },
                      ]
                    : []),
                ]}
              />
            ) : null}
          </div>

          {hint ? <p className={styles.shareHint}>{hint}</p> : null}

          {isPreview ? (
            <p className={styles.shareHint}>
              {t("results.previewOnly")}{" "}
              <Link href="/login?next=%2Finfinite%2Fhistory">
                {t("results.signIn")}
              </Link>{" "}
              {t("results.previewSuffix")}
            </p>
          ) : null}

          {!entry ? (
            <p className={styles.empty}>{t("results.noFinished")}</p>
          ) : null}

          {!hasAny && entry ? (
            <p className={styles.empty}>{t("results.noSwipes")}</p>
          ) : null}

          {liked.length > 0 ? (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{t("results.liked")}</h2>
                <span className={styles.sectionMeta}>
                  {t("results.games", { count: liked.length })}
                </span>
              </div>
              {renderGameList(liked, "hero")}
            </section>
          ) : null}

          {rejected.length > 0 ? (
            <section className={`${styles.section} ${styles.sectionRejected}`}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{t("results.rejected")}</h2>
                <span className={styles.sectionMeta}>
                  {t("results.games", { count: rejected.length })}
                </span>
              </div>
              {renderGameList(rejected, "compact", "center")}
            </section>
          ) : null}

          <div className={styles.footer}>
            {entry && liked.length > 0 && !isPreview ? (
              <Button
                type="button"
                onClick={() => void handleConvertToDeck()}
                disabled={busy}
                variant={ButtonVariant.Accent}
              >
                {busy ? t("results.creating") : t("results.transform")}
              </Button>
            ) : null}
            {entry && !entry.saved && !isPreview ? (
              <Button
                type="button"
                onClick={() => void handleSave()}
                disabled={busy}
                variant={ButtonVariant.Soft}
              >
                {t("results.saveSession")}
              </Button>
            ) : null}
            {user ? (
              <Button href="/history" variant={ButtonVariant.Soft}>
                {t("results.swipeHistory")}
              </Button>
            ) : null}
            <Button
              href={isDeck ? "/deck" : "/infinite"}
              variant={ButtonVariant.Dark}
              onClick={() => router.refresh()}
            >
              {t("results.keepSwiping")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
