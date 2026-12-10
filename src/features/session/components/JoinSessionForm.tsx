"use client";

import { useT } from "@/features/i18n";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { setActiveDeckId } from "@/features/decks/lib/deck-store";
import { useSessionDisplayName } from "@/features/session/lib/use-session-display-name";
import { joinGuestSession } from "@/features/session/lib/sessions";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import { toast } from "@/shared/ui/toast";
import styles from "./JoinSessionForm.module.css";

function codeFromClipboard(raw: string): string | null {
  const text = raw.trim().toUpperCase();
  const fromUrl = text.match(/SWPY-[A-Z0-9]{4}/);
  if (fromUrl) return fromUrl[0];
  const compact = text.replace(/\s+/g, "");
  const suffix = compact.replace(/^SWPY-?/, "");
  if (/^[A-Z0-9]{4}$/.test(suffix)) return `SWPY-${suffix}`;
  return null;
}

export function JoinSessionForm() {
  const t = useT();
  const router = useRouter();
  const [code, setCode] = useState("");
  const { displayName, setDisplayName, ready, askForName } =
    useSessionDisplayName(t("lobby.guest"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function joinLobby() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const session = await joinGuestSession({ code, displayName });
      setActiveDeckId(session.deckId);
      router.push(
        `/session/lobby/${encodeURIComponent(session.code)}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t("lobby.errors.join"));
      setBusy(false);
    }
  }

  async function pasteCode() {
    if (busy) return;
    try {
      const raw = await navigator.clipboard.readText();
      const next = codeFromClipboard(raw);
      if (!next) {
        toast(t("lobby.noCodeInClipboard"));
        return;
      }
      setCode(next);
      setError(null);
    } catch {
      toast(t("lobby.pasteFailed"));
    }
  }

  return (
    <div className={styles.page}>
      <p className={styles.eyebrow}>{t("lobby.joinLobby")}</p>
      <h1 className={styles.title}>{t("lobby.enterCode")}</h1>
      <p className={styles.subtitle}>
        {t("lobby.joinSubtitle")}
      </p>

      <div className={styles.form}>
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
          <div className={styles.fieldHeader}>
            <label htmlFor="join-code" className={styles.fieldLabel}>
              {t("lobby.code")}
            </label>
            <button
              type="button"
              className={styles.paste}
              onClick={() => void pasteCode()}
              disabled={busy || !ready}
            >
              {t("lobby.paste")}
            </button>
          </div>
          <input
            id="join-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={t("lobby.codePlaceholder")}
            className={styles.codeInput}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button
          type="button"
          onClick={() => void joinLobby()}
          disabled={busy || !ready || code.trim().length < 6}
          variant={ButtonVariant.Accent}
        >
          {busy ? t("lobby.joining") : t("lobby.joinLobby")}
        </Button>
        <Button href="/session" variant={ButtonVariant.Dark}>
          {t("lobby.createInstead")}
        </Button>
      </div>
    </div>
  );
}
