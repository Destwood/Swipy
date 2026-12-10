"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import {
  ensureGamesInLibrary,
  getLibraryGameById,
} from "@/features/games/lib/game-library";
import type { Game } from "@/features/games/data/games";
import {
  requeueInfiniteGame,
  readInfiniteSession,
  type InfiniteSessionState,
} from "@/features/session/lib/infinite-session";
import { finalizeInfiniteSession } from "@/features/session/lib/swipe-history";
import type { SwipeVote } from "@/features/session/lib/swipe-run";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import styles from "./InfiniteMatchesPopover.module.css";

type Props = {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onRequeue: () => void;
};

function groupVotes(votes: SwipeVote[]) {
  const liked: SwipeVote[] = [];
  const rejected: SwipeVote[] = [];
  for (const vote of votes) {
    if (vote.value === "like") liked.push(vote);
    else rejected.push(vote);
  }
  return { liked, rejected };
}

export function InfiniteMatchesPopover({
  open,
  anchorRef,
  onClose,
  onRequeue,
}: Props) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<InfiniteSessionState | null>(null);
  const [games, setGames] = useState<Record<string, Game>>({});
  const [busy, setBusy] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!open) {
      setSession(null);
      setGames({});
      setSettled(false);
      return;
    }
    setSettled(false);
    const current = readInfiniteSession();
    setSession(current);
    if (!current?.votes.length) {
      setGames({});
      setSettled(true);
      return;
    }
    const ids = current.votes.map((vote) => vote.gameId);
    const known: Record<string, Game> = {};
    for (const id of ids) {
      const cached = getLibraryGameById(id);
      if (cached) known[id] = cached;
    }
    setGames(known);
    const missing = ids.filter((id) => !known[id]);
    if (missing.length === 0) {
      setSettled(true);
      return;
    }
    void ensureGamesInLibrary(missing)
      .then((list) => {
        setGames((prev) => {
          const map = { ...prev };
          for (const game of list) map[game.id] = game;
          return map;
        });
      })
      .catch(() => undefined)
      .finally(() => setSettled(true));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open || !session) return null;

  const { liked, rejected } = groupVotes(session.votes);
  const ordered = [...liked, ...rejected];

  function handleRequeue(gameId: string) {
    requeueInfiniteGame(gameId);
    setSession(readInfiniteSession());
    onRequeue();
  }

  async function handleFinish() {
    if (busy || !session || session.votes.length === 0) return;
    setBusy(true);
    try {
      if (session.finishedHistoryId) {
        onClose();
        router.push(
          `/infinite/matches?session=${encodeURIComponent(session.finishedHistoryId)}`,
        );
        return;
      }
      const entry = await finalizeInfiniteSession();
      onClose();
      router.push(
        entry
          ? `/infinite/matches?session=${encodeURIComponent(entry.id)}`
          : "/infinite/matches",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={panelRef} className={styles.panel} role="dialog" aria-label="Session matches">
      <div className={styles.header}>
        <p className={styles.title}>Matches</p>
        <p className={styles.meta}>{session.votes.length} swiped</p>
      </div>

      {ordered.length === 0 ? (
        <p className={styles.empty}>Swipe a few games first.</p>
      ) : (
        <ul className={styles.list}>
          {ordered.map((vote) => {
            const game = games[vote.gameId];
            return (
              <li key={vote.gameId} className={styles.row}>
                <span
                  className={`${styles.badge} ${
                    vote.value === "like" ? styles.badgeLike : styles.badgeSkip
                  }`}
                >
                  {vote.value === "like" ? "Like" : "Skip"}
                </span>
                {game || settled ? (
                  <span className={styles.gameTitle}>
                    {game?.title ?? "Unknown game"}
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className={`${styles.gameTitle} ${styles.titlePlaceholder} sw-shimmer`}
                  />
                )}
                <button
                  type="button"
                  className={styles.requeueBtn}
                  title="Return to swipe list"
                  aria-label={`Return ${game?.title ?? "game"} to swipe list`}
                  onClick={() => handleRequeue(vote.gameId)}
                >
                  <ChevronLeftIcon className={styles.requeueIcon} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className={styles.footer}>
        <Button
          type="button"
          size={ButtonSize.Sm}
          variant={ButtonVariant.Accent}
          disabled={busy || ordered.length === 0}
          onClick={() => void handleFinish()}
        >
          {session.finishedHistoryId ? "View results" : "Finish"}
        </Button>
      </div>
    </div>
  );
}
