"use client";

import { localizeDeck } from "@/features/decks/lib/deck-label";
import { useT } from "@/features/i18n";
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
  const t = useT();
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
    useSessionDisplayName(t("lobby.guest"));

  const reloadLobby = useCallback(async () => {
    const session = await fetchSessionByCode(code);
    if (!session) {
      setError(t("lobby.errors.lobbyNotFound"));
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
          ? t("lobby.deckWithCount", {
              name: localizeDeck(t, deck).name,
              count: deck.gameIds.length,
            })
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
    setDeckName(
      deck
        ? localizeDeck(t, deck).name
        : freshSession.deck_name || t("swipe.deckFallback"),
    );
    setDeckLabel(
      deck
        ? t("lobby.deckWithCount", {
            name: localizeDeck(t, deck).name,
            count: deck.gameIds.length,
          })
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
      navigatedToDeck.current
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
        setError(e instanceof Error ? e.message : t("lobby.errors.loadLobby"));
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
      setError(e instanceof Error ? e.message : t("lobby.errors.join"));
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
      setError(e instanceof Error ? e.message : t("lobby.errors.start"));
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
          <PageBackLink href="/session">{t("lobby.backToSession")}</PageBackLink>
          <div className={styles.header}>
            <div>
              <p className={styles.eyebrow}>{t("lobby.eyebrow")}</p>
              <h1 className={styles.title}>
                {needsJoin ? t("lobby.joinThis") : t("lobby.friendsInSession")}
              </h1>
              <p className={styles.deckLabel}>
                {t("lobby.deckLabel")} <span className={styles.deckName}>{deckLabel}</span>
                {!needsJoin && !loading ? (
                  <button
                    type="button"
                    className={styles.viewGames}
                    onClick={() => setGamesOpen(true)}
                  >
                    {t("lobby.viewGames")}
                  </button>
                ) : null}
              </p>
            </div>
            {!needsJoin ? (
              <span className={styles.readyCount}>
                {t("lobby.ready", { ready: readyCount, total: members.length })}
              </span>
            ) : null}
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {loading ? (
            <p className={styles.waitingText}>{t("lobby.loadingLobby")}</p>
          ) : needsJoin ? (
            <div className={styles.actions}>
              {sessionStatus === "swiping" ? (
                <p className={styles.waitingText}>
                  {t("lobby.alreadyStarted")}
                </p>
              ) : null}
              {autoJoining ? (
                <p className={styles.waitingText}>{t("lobby.joiningLobby")}</p>
              ) : null}
              {needsJoin && !askForName && error && !busy ? (
                <Button
                  type="button"
                  onClick={() => void onJoin()}
                  variant={ButtonVariant.Accent}
                >
                  {t("common.retry")}
                </Button>
              ) : null}
              {joiningAsGuest ? (
                <>
                  <label className={styles.joinField}>
                    <span className={styles.joinLabel}>{t("lobby.yourName")}</span>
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
                    {busy ? t("lobby.joining") : t("lobby.joinLobby")}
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

                <section className={styles.invite} aria-label={t("lobby.invite")}>
                  <div className={styles.inviteCopy}>
                    <p className={styles.inviteTitle}>{t("lobby.inviteTitle")}</p>
                    <p className={styles.inviteText}>
                      {t("lobby.inviteText")}
                    </p>
                  </div>
                  <SessionCodeCopy
                    code={code}
                    copyValue={inviteUrl}
                    label={t("lobby.sessionCode")}
                    hint={t("lobby.copyLobbyLink")}
                    align="start"
                    className={styles.inviteCode}
                  />
                </section>
              </div>

              <div className={styles.actions}>
                {isHost ? (
                  <Button
                    type="button"
                    onClick={() => void onStart()}
                    disabled={busy || members.length === 0}
                    variant={ButtonVariant.Accent}
                  >
                    {busy ? t("lobby.starting") : t("lobby.start")}
                  </Button>
                ) : (
                  <p className={styles.waitingText}>
                    {sessionStatus === "swiping"
                      ? t("lobby.sessionStarted")
                      : t("lobby.waitingHost")}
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
