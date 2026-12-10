"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { MemberRow } from "@/features/session/components/MemberRow";
import { SessionCodeCopy } from "@/features/session/components/SessionCodeCopy";
import { SessionGamesDialog } from "@/features/session/components/SessionGamesDialog";
import type { SessionMember } from "@/features/session/data/session";
import { getDeckById, setActiveDeckId } from "@/features/decks/lib/deck-store";
import {
  getActiveSession,
  getMembershipByCode,
  normalizeCode,
  setActiveSession,
  toUiMember,
  type ActiveSession,
  type DbSession,
} from "@/features/session/lib/session-context";
import { buildLobbyInviteUrl } from "@/features/session/lib/session-invite";
import { useSessionDisplayName } from "@/features/session/lib/use-session-display-name";
import {
  fetchMembers,
  fetchSession,
  fetchSessionByCode,
  joinGuestSession,
  startSessionSwiping,
  subscribeToMembers,
} from "@/features/session/lib/sessions";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import { PageBackLink } from "@/shared/ui/PageBackLink";
import styles from "@/app/session/lobby/page.module.css";

type Props = {
  code: string;
};

function resolveActiveForCode(
  code: string,
  sessionId: string,
  deckId: string,
): ActiveSession | null {
  const normalized = normalizeCode(code);
  const current = getActiveSession();
  if (current && current.sessionId === sessionId) {
    if (current.deckId !== deckId || current.code !== normalized) {
      const next = { ...current, code: normalized, deckId };
      setActiveSession(next);
      return next;
    }
    return current;
  }

  const cached = getMembershipByCode(normalized);
  if (!cached || cached.sessionId !== sessionId) return null;

  const restored: ActiveSession = {
    sessionId: cached.sessionId,
    memberId: cached.memberId,
    code: normalized,
    deckId,
    isHost: cached.isHost,
    displayName: cached.displayName,
    guestToken: cached.guestToken,
  };
  setActiveSession(restored);
  return restored;
}

export function SessionLobbyClient({ code: rawCode }: Props) {
  const router = useRouter();
  const code = normalizeCode(rawCode);
  const [deckLabel, setDeckLabel] = useState("…");
  const [deckName, setDeckName] = useState("Deck");
  const [gamesOpen, setGamesOpen] = useState(false);
  const [members, setMembers] = useState<SessionMember[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [needsJoin, setNeedsJoin] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<DbSession["status"]>("lobby");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigatedToDeck = useRef(false);
  const autoJoinStarted = useRef(false);
  const { displayName, setDisplayName, ready: nameReady, askForName, isLoggedIn } =
    useSessionDisplayName("Guest");

  const reloadLobby = useCallback(async () => {
    const session = await fetchSessionByCode(code);
    if (!session) {
      setError("Lobby not found. Check the link or code.");
      setNeedsJoin(false);
      setLoading(false);
      return;
    }

    setSessionId(session.id);
    setActiveDeckId(session.deck_id);
    setSessionStatus(session.status);

    const active = resolveActiveForCode(code, session.id, session.deck_id);
    if (!active) {
      setNeedsJoin(true);
      setIsHost(false);
      const deck = await getDeckById(session.deck_id);
      setDeckLabel(
        deck
          ? `${deck.name} · ${deck.gameIds.length} games`
          : session.deck_name || session.deck_id,
      );
      setLoading(false);
      if (session.status === "swiping") {
        setError(null);
      }
      return;
    }

    setNeedsJoin(false);
    setIsHost(active.isHost);

    const [freshSession, dbMembers] = await Promise.all([
      fetchSession(session.id),
      fetchMembers(session.id),
    ]);

    const deck = await getDeckById(freshSession.deck_id);
    setDeckName(deck?.name ?? (freshSession.deck_name || "Deck"));
    setDeckLabel(
      deck
        ? `${deck.name} · ${deck.gameIds.length} games`
        : freshSession.deck_name || freshSession.deck_id,
    );
    setMembers(dbMembers.map(toUiMember));
    setLoading(false);
    setSessionStatus(freshSession.status);
  }, [code]);

  useEffect(() => {
    if (
      needsJoin ||
      gamesOpen ||
      sessionStatus !== "swiping" ||
      navigatedToDeck.current ||
      new URLSearchParams(window.location.search).has("stay")
    ) {
      return;
    }
    navigatedToDeck.current = true;
    router.push("/session/deck");
  }, [needsJoin, gamesOpen, sessionStatus, router]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    void reloadLobby().catch((e) => {
      if (!cancelled) {
        setError(e instanceof Error ? e.message : "Failed to load lobby");
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [reloadLobby]);

  useEffect(() => {
    if (!sessionId || needsJoin) return;

    const unsub = subscribeToMembers(sessionId, () => {
      void reloadLobby().catch(() => undefined);
    });

    const poll = window.setInterval(() => {
      void reloadLobby().catch(() => undefined);
    }, 2000);

    return () => {
      unsub();
      window.clearInterval(poll);
    };
  }, [sessionId, needsJoin, reloadLobby]);

  const onJoin = useCallback(async () => {
    if (busy || !nameReady) return;
    setBusy(true);
    setError(null);
    try {
      const active = await joinGuestSession({ code, displayName });
      setActiveDeckId(active.deckId);
      setNeedsJoin(false);
      await reloadLobby();
    } catch (e) {
      autoJoinStarted.current = false;
      setError(e instanceof Error ? e.message : "Failed to join");
    } finally {
      setBusy(false);
    }
  }, [busy, nameReady, code, displayName, reloadLobby]);

  useEffect(() => {
    if (
      loading ||
      !needsJoin ||
      !nameReady ||
      askForName ||
      autoJoinStarted.current
    ) {
      return;
    }
    autoJoinStarted.current = true;
    void onJoin();
  }, [loading, needsJoin, nameReady, askForName, onJoin]);

  async function onStart() {
    const active = getActiveSession();
    if (!active || busy) return;
    setBusy(true);
    setError(null);
    try {
      await startSessionSwiping(active.sessionId);
      router.push("/session/deck");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
      setBusy(false);
    }
  }

  const readyCount = members.filter((m) => m.status !== "waiting").length;
  const inviteUrl = buildLobbyInviteUrl(code);
  const joiningAsGuest = needsJoin && askForName;
  const autoJoining = needsJoin && isLoggedIn && (busy || !nameReady);

  return (
    <div className={styles.root}>
      <AppTopBar />

      <div className={styles.content}>
        <div className={styles.inner}>
          <PageBackLink href="/session">← Session</PageBackLink>
          <div className={styles.header}>
            <div>
              <p className={styles.eyebrow}>Lobby</p>
              <h1 className={styles.title}>
                {needsJoin ? "Join this lobby" : "Friends in this session"}
              </h1>
              <p className={styles.deckLabel}>
                Deck: <span className={styles.deckName}>{deckLabel}</span>
                {!needsJoin && !loading ? (
                  <button
                    type="button"
                    className={styles.viewGames}
                    onClick={() => setGamesOpen(true)}
                  >
                    View games
                  </button>
                ) : null}
              </p>
            </div>
            {!needsJoin ? (
              <span className={styles.readyCount}>
                {readyCount}/{members.length} ready
              </span>
            ) : null}
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {loading ? (
            <p className={styles.waitingText}>Loading lobby…</p>
          ) : needsJoin ? (
            <div className={styles.actions}>
              {sessionStatus === "swiping" ? (
                <p className={styles.waitingText}>
                  This session already started. You can still join and swipe at
                  your own pace.
                </p>
              ) : null}
              {autoJoining ? (
                <p className={styles.waitingText}>Joining lobby…</p>
              ) : null}
              {needsJoin && !askForName && error && !busy ? (
                <Button
                  type="button"
                  onClick={() => void onJoin()}
                  variant={ButtonVariant.Accent}
                >
                  Try again
                </Button>
              ) : null}
              {joiningAsGuest ? (
                <>
                  <label className={styles.joinField}>
                    <span className={styles.joinLabel}>Your name</span>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className={styles.joinInput}
                      autoComplete="nickname"
                    />
                  </label>
                  <Button
                    type="button"
                    onClick={() => void onJoin()}
                    disabled={busy || !nameReady}
                    variant={ButtonVariant.Accent}
                  >
                    {busy ? "Joining…" : "Join lobby"}
                  </Button>
                </>
              ) : null}
            </div>
          ) : (
            <>
              <div className={styles.layout}>
                <ul className={styles.memberList}>
                  {members.map((member) => (
                    <MemberRow key={member.id} member={member} />
                  ))}
                </ul>

                <section className={styles.invite} aria-label="Invite">
                  <div className={styles.inviteCopy}>
                    <p className={styles.inviteTitle}>Invite friends</p>
                    <p className={styles.inviteText}>
                      Share the code or link while everyone joins.
                    </p>
                  </div>
                  <SessionCodeCopy
                    code={code}
                    copyValue={inviteUrl}
                    label="Session code"
                    hint="Click to copy lobby link"
                    align="start"
                    className={styles.inviteCode}
                  />
                </section>
              </div>

              <div className={styles.actions}>
                {sessionStatus === "swiping" ? (
                  <Button href="/session/deck" variant={ButtonVariant.Accent}>
                    Back to swiping
                  </Button>
                ) : isHost ? (
                  <Button
                    type="button"
                    onClick={() => void onStart()}
                    disabled={busy || members.length === 0}
                    variant={ButtonVariant.Accent}
                  >
                    {busy ? "Starting…" : "Start session swipe"}
                  </Button>
                ) : (
                  <p className={styles.waitingText}>
                    Waiting for host to start…
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <SessionGamesDialog
        open={gamesOpen}
        sessionId={sessionId}
        deckName={deckName}
        started={sessionStatus === "swiping"}
        onClose={() => setGamesOpen(false)}
      />
    </div>
  );
}
