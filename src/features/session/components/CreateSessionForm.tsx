"use client";

import { localizeDeck } from "@/features/decks/lib/deck-label";
import { useT } from "@/features/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Deck } from "@/features/decks/data/decks";
import { listDecks, setActiveDeckId } from "@/features/decks/lib/deck-store";
import { useSessionDisplayName } from "@/features/session/lib/use-session-display-name";
import { createGuestSession } from "@/features/session/lib/sessions";
import {
  clearSessionCreateCode,
  getOrCreateSessionCreateCode,
  getSessionCreateDeckId,
  setSessionCreateDeckId,
} from "@/features/session/lib/session-create-deck";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import styles from "./CreateSessionForm.module.css";

export function CreateSessionForm() {
  const t = useT();
  const router = useRouter();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [deckId, setDeckId] = useState("");
  const [decksLoading, setDecksLoading] = useState(true);
  const { displayName, setDisplayName, ready, askForName } =
    useSessionDisplayName(t("lobby.host"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionCode, setSessionCode] = useState("");

  useEffect(() => {
    let cancelled = false;
    setDecksLoading(true);
    void (async () => {
      const all = await listDecks();
      if (cancelled) return;
      setDecks(all);
      const pending = getSessionCreateDeckId();
      setDeckId(
        pending && all.some((d) => d.id === pending) ? pending : "",
      );
      setSessionCode(getOrCreateSessionCreateCode());
      setDecksLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function openLobby() {
    if (!deckId || busy) return;
    setBusy(true);
    setError(null);
    try {
      setActiveDeckId(deckId);
      setSessionCreateDeckId(deckId);
      const session = await createGuestSession({
        deckId,
        displayName,
        code: sessionCode,
      });
      clearSessionCreateCode();
      router.push(
        `/session/lobby/${encodeURIComponent(session.code)}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t("lobby.errors.createSession"));
      setBusy(false);
    }
  }

  const selected = decks.find((d) => d.id === deckId);
  const localizedSelected = selected ? localizeDeck(t, selected) : undefined;
  const canOpenLobby = Boolean(deckId) && Boolean(sessionCode) && !busy && ready && !decksLoading;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {askForName ? (
          <label className={styles.field}>
            <span className={styles.fieldLabel}>{t("lobby.yourName")}</span>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={styles.input}
              autoComplete="nickname"
            />
          </label>
        ) : null}

        <div className={styles.field}>
          <span className={styles.fieldLabel}>{t("lobby.deck")}</span>
          <div className={styles.deckRow}>
            <div className={styles.deckInfo}>
              {decksLoading ? (
                <div aria-busy="true" aria-label={t("lobby.loadingDeck")}>
                  <div className={`${styles.skeletonName} sw-shimmer`} />
                  <div className={`${styles.skeletonHint} sw-shimmer`} />
                </div>
              ) : selected ? (
                <>
                  <span className={styles.deckName}>{localizedSelected?.name}</span>
                  <span className={styles.deckHint}>
                    {localizedSelected?.description ??
                      t("lobby.gamesInDeck", {
                        count: selected.gameIds.length,
                      })}
                  </span>
                </>
              ) : (
                <span className={styles.deckEmpty}>{t("lobby.selectDeck")}</span>
              )}
            </div>
            <Button
              href="/session/pick-deck"
              variant={ButtonVariant.Soft}
              size={ButtonSize.Sm}
              className={styles.deckAction}
            >
              {selected ? t("lobby.changeDeck") : t("lobby.selectDeck")}
            </Button>
          </div>
        </div>

        <Link href="/decks/new" className={styles.newDeckLink}>
          {t("lobby.createNewDeck")}
        </Link>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button
          type="button"
          onClick={() => void openLobby()}
          disabled={!canOpenLobby}
          variant={ButtonVariant.Accent}
        >
          {busy ? t("lobby.creating") : t("lobby.openLobby")}
        </Button>
        <Button href="/session/join" variant={ButtonVariant.Dark}>
          {t("lobby.joinLobby")}
        </Button>
      </div>
    </div>
  );
}
