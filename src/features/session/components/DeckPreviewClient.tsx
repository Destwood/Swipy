"use client";

import { localizeDeck } from "@/features/decks/lib/deck-label";
import { useT } from "@/features/i18n";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import HeartIcon from "@/assets/icons/heart.svg";
import HomeIcon from "@/assets/icons/home.svg";
import SlidersIcon from "@/assets/icons/sliders.svg";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import {
  SwipeDeckCardSkeleton,
  SwipeDeckPageSkeleton,
} from "@/features/session/components/skeletons/SwipeDeckPageSkeleton";
import type { Game } from "@/features/games/data/games";
import {
  getLibraryGameById,
  hydrateSeedGamesFromIgdb,
} from "@/features/games/lib/game-library";
import { getActiveDeck, getActiveDeckGames } from "@/features/decks/lib/deck-store";
import { DeckSwipeStage } from "@/features/session/components/DeckSwipeStage";
import { InfiniteModeDialog } from "@/features/session/components/InfiniteModeDialog";
import { InfiniteMatchesPopover } from "@/features/session/components/InfiniteMatchesPopover";
import { SwipeUndoChip } from "@/features/session/components/SwipeUndoChip";
import { gameIsIgnored } from "@/features/games/lib/ignore-list";
import { useIgnoreList } from "@/features/games/lib/use-ignore-list";
import { useIgnoredGames } from "@/features/games/lib/use-ignored-games";
import {
  filtersToKey,
  infiniteFilterLabel,
  type InfiniteFilterState,
} from "@/features/session/lib/infinite-filters";
import {
  consumeRequeueHead,
  getOrCreateInfiniteSession,
  patchInfiniteSession,
  popLastInfiniteVote,
  readInfiniteSession,
  rebaseInfiniteSession,
  recordInfiniteVote,
  subscribeInfiniteSession,
  type InfiniteSessionState,
} from "@/features/session/lib/infinite-session";
import {
  INFINITE_PREFETCH_REMAINING,
  useInfiniteGames,
} from "@/features/session/lib/use-infinite-games";
import {
  infiniteRunLabel,
  popLastSwipeVote,
  recordSwipeVote,
  startSwipeRun,
} from "@/features/session/lib/swipe-run";
import {
  finalizeInfiniteSession,
  finalizeSwipeRun,
} from "@/features/session/lib/swipe-history";
import { toast } from "@/shared/ui/toast";
import { markGameSeen } from "@/features/session/lib/seen-games";
import { useSwipeUndo } from "@/features/session/lib/use-swipe-undo";
import { PageBackLink } from "@/shared/ui/PageBackLink";
import styles from "./SessionDeckClient.module.css";

type Props = {
  mode: "infinite" | "deck";
};

export function DeckPreviewClient({ mode }: Props) {
  const t = useT();
  const infinite = mode === "infinite";
  const router = useRouter();
  const runStarted = useRef(false);
  const finishing = useRef(false);
  const [deckGames, setDeckGames] = useState<Game[]>([]);
  const [deckName, setDeckName] = useState(() => t("swipe.deckFallback"));
  const [deckReady, setDeckReady] = useState(false);
  const [deckIndex, setDeckIndex] = useState(0);
  const [streamIndex, setStreamIndex] = useState(() =>
    typeof window !== "undefined"
      ? (readInfiniteSession()?.streamIndex ?? 0)
      : 0,
  );
  const [swipeKey, setSwipeKey] = useState(0);
  const [session, setSession] = useState<InfiniteSessionState | null>(() =>
    typeof window !== "undefined" ? readInfiniteSession() : null,
  );
  const [matchesOpen, setMatchesOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [booted, setBooted] = useState(false);
  const matchesBtnRef = useRef<HTMLButtonElement>(null);
  const undo = useSwipeUndo();
  const ignore = useIgnoreList();
  const ignoredGames = useIgnoredGames();
  const bannedIds = ignoredGames.entries.map((row) => row.gameId);
  const stream = useInfiniteGames(bannedIds);
  const games = infinite ? stream.games : deckGames;
  const ready = infinite
    ? stream.loading === false && ignoredGames.ready
    : deckReady;

  const filterLabel = infiniteFilterLabel(t, stream.filters);
  const runLabel = infinite ? infiniteRunLabel(filterLabel) : deckName;
  const filterKey = infinite ? filtersToKey(stream.filters) : "";

  const refreshSession = useCallback(() => {
    setSession(readInfiniteSession());
  }, []);

  useEffect(() => {
    if (!infinite) return;

    let current = readInfiniteSession();
    if (!current) {
      current = getOrCreateInfiniteSession({ label: runLabel, filterKey });
    }

    setSession(current);
    setStreamIndex(current.streamIndex);

    return subscribeInfiniteSession(() => {
      const next = readInfiniteSession();
      if (!next) return;
      setSession((prev) =>
        prev?.updatedAt === next.updatedAt && prev?.id === next.id ? prev : next,
      );
      setStreamIndex((idx) => (idx === next.streamIndex ? idx : next.streamIndex));
    });
  }, [infinite, runLabel, filterKey]);

  const gameIdsKey = useMemo(
    () => (infinite ? games.map((game) => game.id).join(",") : ""),
    [infinite, games],
  );

  useEffect(() => {
    if (!infinite || games.length === 0) return;
    const savedIndex = readInfiniteSession()?.streamIndex ?? streamIndex;
    if (savedIndex >= games.length) return;
    if (streamIndex !== savedIndex) {
      setStreamIndex(savedIndex);
    }
  }, [infinite, games.length, streamIndex]);

  useEffect(() => {
    if (!infinite || !gameIdsKey) return;
    const current = readInfiniteSession();
    if (!current) return;
    const ids = gameIdsKey.split(",").filter(Boolean);
    const merged = [...new Set([...current.loadedGameIds, ...ids])];
    if (merged.length === current.loadedGameIds.length) return;
    patchInfiniteSession({ loadedGameIds: merged });
  }, [infinite, gameIdsKey]);

  useEffect(() => {
    if (infinite) return;
    let cancelled = false;
    void (async () => {
      await hydrateSeedGamesFromIgdb();
      if (cancelled) return;
      const blocked = { genres: ignore.genres, platforms: ignore.platforms };
      const deck = await getActiveDeck();
      const list = await getActiveDeckGames();
      if (cancelled) return;
      const next = list.filter((game) => !gameIsIgnored(game, blocked));
      const resolvedName = deck
        ? localizeDeck(t, deck).name
        : t("swipe.deckFallback");
      setDeckName(resolvedName);
      setDeckGames(next);
      setDeckIndex(0);
      if (!runStarted.current) {
        runStarted.current = true;
        startSwipeRun({ mode: "deck", label: resolvedName });
      }
      setDeckReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [infinite, ignore.ready, ignore.genres, ignore.platforms]);

  useEffect(() => {
    if (!infinite) return;
    if (games.length - streamIndex > INFINITE_PREFETCH_REMAINING) return;
    if (!stream.hasMore || stream.loadingMore || stream.loading) return;
    stream.loadMore();
  }, [
    infinite,
    streamIndex,
    games.length,
    stream.hasMore,
    stream.loadingMore,
    stream.loading,
    stream.loadMore,
  ]);

  const requeueFifo = session?.requeueFifo ?? [];
  const streamCurrent = games[streamIndex];
  const requeueCurrent = requeueFifo[0]
    ? getLibraryGameById(requeueFifo[0])
    : undefined;
  const current = infinite
    ? (requeueCurrent ?? streamCurrent)
    : deckGames[deckIndex];
  const next = infinite
    ? requeueFifo[1]
      ? getLibraryGameById(requeueFifo[1])
      : requeueFifo[0]
        ? streamCurrent
        : games[streamIndex + 1]
    : deckGames[deckIndex + 1];

  async function finishDeckRun() {
    try {
      const entry = await finalizeSwipeRun();
      router.push(
        entry
          ? `/infinite/matches?session=${encodeURIComponent(entry.id)}`
          : "/infinite/matches",
      );
    } catch {
      toast(t("swipe.saveFailed"));
    } finally {
      finishing.current = false;
    }
  }

  async function finishInfiniteRun() {
    try {
      const entry = await finalizeInfiniteSession();
      router.push(
        entry
          ? `/infinite/matches?session=${encodeURIComponent(entry.id)}`
          : "/infinite/matches",
      );
    } catch {
      toast(t("swipe.saveFailed"));
    } finally {
      finishing.current = false;
    }
  }

  function advanceDeck(value: "like" | "dislike") {
    if (!current || finishing.current) return false;
    recordSwipeVote(current.id, value);
    undo.record(deckIndex);
    if (deckIndex >= deckGames.length - 1) {
      finishing.current = true;
      void finishDeckRun();
      return false;
    }
    setDeckIndex((i) => i + 1);
    return true;
  }

  function applyFilters(nextFilters: InfiniteFilterState) {
    const seenIds = games.slice(0, streamIndex).map((game) => game.id);
    rebaseInfiniteSession({
      label: infiniteRunLabel(infiniteFilterLabel(t, nextFilters)),
      filterKey: filtersToKey(nextFilters),
      seenIds,
    });
    stream.applyFilters(nextFilters, seenIds);
    setStreamIndex(seenIds.length);
    refreshSession();
    setSwipeKey((key) => key + 1);
  }

  function persistStreamIndex(nextIndex: number) {
    setStreamIndex(nextIndex);
    patchInfiniteSession({ streamIndex: nextIndex });
  }

  function swipe(value: "like" | "dislike"): boolean {
    if (!current) return false;
    recordInfiniteVote(current.id, value);
    markGameSeen(current.id, readInfiniteSession()?.id ?? "");
    refreshSession();
    undo.record(streamIndex);

    if (requeueFifo.length > 0) {
      consumeRequeueHead();
      refreshSession();
      setSwipeKey((key) => key + 1);
      return true;
    }

    if (streamIndex >= games.length - 1) {
      if (stream.hasMore) {
        stream.loadMore();
        return false;
      }
      if (!stream.loadingMore && !finishing.current) {
        finishing.current = true;
        void finishInfiniteRun();
      }
      return false;
    }
    persistStreamIndex(streamIndex + 1);
    return true;
  }

  function undoLast() {
    const prev = undo.back();
    if (prev == null) return;
    if (!infinite) {
      popLastSwipeVote();
      setDeckIndex(prev);
      setSwipeKey((key) => key + 1);
      return;
    }
    popLastInfiniteVote();
    refreshSession();
    persistStreamIndex(prev);
    setSwipeKey((key) => key + 1);
  }

  function trashCurrent() {
    if (!current || !infinite) return;
    void ignoredGames.ignore(current.id);
    if (requeueFifo.length > 0) {
      consumeRequeueHead();
      refreshSession();
    } else {
      persistStreamIndex(Math.min(streamIndex, Math.max(0, games.length - 1)));
    }
    if (games.length <= 1 && stream.hasMore) stream.loadMore();
    setSwipeKey((key) => key + 1);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.body.dataset.galleryOpen) return;
      if (e.key === "Backspace" || e.key === "u" || e.key === "U") {
        e.preventDefault();
        undoLast();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (ready && !booted) setBooted(true);

  if (!ready && !booted) {
    return <SwipeDeckPageSkeleton />;
  }

  const likedCount =
    session?.votes.filter((vote) => vote.value === "like").length ?? 0;

  const matchesDock = infinite ? (
    <div className={styles.chromeEndPopover}>
      <button
        ref={matchesBtnRef}
        type="button"
        className={`${styles.chromeChip} ${styles.matchesChip}`}
        aria-expanded={matchesOpen}
        onClick={() => setMatchesOpen((open) => !open)}
      >
        <HeartIcon className={styles.chipIcon} aria-hidden />
        {t("swipe.matches")}
        <span className={styles.chipCount}>{likedCount}</span>
      </button>
      <InfiniteMatchesPopover
        open={matchesOpen}
        anchorRef={matchesBtnRef}
        onClose={() => setMatchesOpen(false)}
        onRequeue={() => {
          refreshSession();
          setSwipeKey((key) => key + 1);
        }}
      />
    </div>
  ) : null;

  return (
    <div className={styles.root}>
      <div aria-hidden className={styles.glow} />
      <AppTopBar />

      <div className={styles.stage}>
        <div className={`${styles.sessionChrome} ${styles.sessionChromeWide}`}>
          <div className={styles.chromeStart}>
            <div className={styles.chromeNav}>
              <PageBackLink href={infinite ? "/" : "/decks"} className={styles.chromeChip}>
                {infinite ? (
                  <HomeIcon className={styles.chipGlyph} aria-hidden />
                ) : (
                  <ChevronLeftIcon className={styles.chipGlyph} aria-hidden />
                )}
                {infinite ? t("swipe.home") : t("swipe.decks")}
              </PageBackLink>
              {infinite ? (
                <button
                  type="button"
                  className={`${styles.chromeChip} ${styles.modeChip} ${styles.modeChipAction}`}
                  aria-haspopup="dialog"
                  onClick={() => setFiltersOpen(true)}
                >
                  <span className={styles.liveDot} />
                  {t("home.infiniteMode")}
                  <SlidersIcon className={styles.chipGlyph} aria-hidden />
                </button>
              ) : (
                <span className={`${styles.chromeChip} ${styles.modeChip}`}>
                  {deckName}
                </span>
              )}
              {infinite && filterLabel ? (
                <button
                  type="button"
                  className={`${styles.chromeChip} ${styles.modeChip} ${styles.modeChipAction}`}
                  aria-haspopup="dialog"
                  onClick={() => setFiltersOpen(true)}
                >
                  {filterLabel}
                </button>
              ) : null}
              <SwipeUndoChip disabled={!undo.canUndo} onUndo={undoLast} />
            </div>
          </div>

        </div>

        {!ready ? (
          <>
            <div className={styles.dockFallback}>{matchesDock}</div>
            <SwipeDeckCardSkeleton />
          </>
        ) : current ? (
          <DeckSwipeStage
            current={current}
            next={next}
            preload={
              infinite
                ? games.slice(streamIndex + 2, streamIndex + 6)
                : deckGames.slice(deckIndex + 2, deckIndex + 6)
            }
            enabled
            swipeKey={swipeKey}
            dock={matchesDock}
            onIgnore={infinite ? trashCurrent : undefined}
            onLike={() => (infinite ? swipe("like") : advanceDeck("like"))}
            onSkip={() => (infinite ? swipe("dislike") : advanceDeck("dislike"))}
          />
        ) : (
          <>
            <div className={styles.dockFallback}>{matchesDock}</div>
            <div className={styles.emptyPage}>
              <p className={styles.emptyText}>
                {infinite
                  ? stream.error ??
                    (stream.hasMore || stream.loadingMore
                      ? t("swipe.loadingGames")
                      : stream.filters.skipSeen
                      ? t("swipe.seenEverything")
                      : t("swipe.noGamesMatch"))
                  : t("swipe.pickDeckFirst")}
              </p>
            </div>
          </>
        )}
      </div>

      {infinite ? (
        <InfiniteModeDialog
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          onApply={applyFilters}
        />
      ) : null}
    </div>
  );
}
