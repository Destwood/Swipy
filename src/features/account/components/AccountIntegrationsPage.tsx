"use client";

import Image from "next/image";
import { useEffect } from "react";
import {
  getClientLocale,
  intlLocale,
  useT,
  type MessageKey,
  type Translate,
} from "@/features/i18n";
import { AccountContentSkeleton } from "@/features/account/components/AccountContentSkeleton";
import { AccountShell } from "@/features/account/components/AccountShell";
import shell from "@/features/account/components/AccountShell.module.css";
import type { SteamLibraryMode } from "@/features/steam/lib/library-filter";
import { useSteamConnection } from "@/features/steam/lib/use-steam";
import type { SteamLink } from "@/features/steam/lib/types";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import { FilterChip } from "@/shared/ui/FilterChip";
import { toast } from "@/shared/ui/toast";
import styles from "./AccountIntegrationsPage.module.css";

const MODE_OPTIONS: { value: SteamLibraryMode; labelKey: MessageKey }[] = [
  { value: "all", labelKey: "account.integrations.modeAll" },
  { value: "hide-owned", labelKey: "account.integrations.modeHideOwned" },
  { value: "only-owned", labelKey: "account.integrations.modeOnlyOwned" },
  { value: "only-wishlist", labelKey: "account.integrations.modeOnlyWishlist" },
];

const RESULT_MESSAGES: Record<string, MessageKey> = {
  connected: "account.integrations.resultConnected",
  taken: "account.integrations.resultTaken",
  "sync-failed": "account.integrations.resultSyncFailed",
  error: "account.integrations.resultError",
};

type Props = { result?: string };

function libraryNote(t: Translate, link: SteamLink, ownedCount: number): string {
  switch (link.libraryStatus) {
    case "private":
      return t("account.integrations.libraryPrivate");
    case "error":
      return t("account.integrations.libraryError");
    case "pending":
      return t("account.integrations.waitingFirstSync");
    default:
      return t("account.integrations.libraryCount", { count: ownedCount });
  }
}

function wishlistNote(
  t: Translate,
  link: SteamLink,
  wishlistCount: number,
): string {
  switch (link.wishlistStatus) {
    case "empty":
      return t("account.integrations.wishlistEmpty");
    case "error":
      return t("account.integrations.wishlistError");
    case "pending":
      return t("account.integrations.waitingFirstSync");
    default:
      return t("account.integrations.wishlistCount", { count: wishlistCount });
  }
}

function syncedLabel(t: Translate, iso: string | null): string {
  if (!iso) return t("account.integrations.neverSynced");
  return t("account.integrations.synced", {
    date: new Date(iso).toLocaleString(intlLocale(getClientLocale())),
  });
}

export function AccountIntegrationsPage({ result }: Props) {
  const t = useT();
  const steam = useSteamConnection();

  useEffect(() => {
    const key = result ? RESULT_MESSAGES[result] : undefined;
    if (key) toast(t(key));
  }, [result, t]);

  if (!steam.ready) {
    return (
      <AccountShell title={t("account.integrations.title")}>
        <AccountContentSkeleton />
      </AccountShell>
    );
  }

  const link = steam.link;

  async function onSync() {
    const ok = await steam.sync();
    toast(
      ok
        ? t("account.integrations.syncOk")
        : t("account.integrations.syncFail"),
    );
  }

  async function onDisconnect() {
    const ok = await steam.disconnect();
    toast(
      ok
        ? t("account.integrations.disconnectOk")
        : t("account.integrations.disconnectFail"),
    );
  }

  return (
    <AccountShell title={t("account.integrations.title")}>
      <section className={shell.panel}>
        <h2 className={shell.panelTitle}>{t("account.integrations.steam")}</h2>

        {link ? (
          <>
            <div className={shell.identity}>
              <div className={shell.avatar}>
                {link.avatarUrl ? (
                  <Image
                    src={link.avatarUrl}
                    alt=""
                    width={64}
                    height={64}
                    className={shell.avatarImg}
                    unoptimized
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  (link.personaName ?? "S").slice(0, 1).toUpperCase()
                )}
              </div>
              <div className={shell.identityText}>
                <p className={shell.displayName}>
                  {link.personaName ?? t("account.integrations.steamAccount")}
                </p>
                <p className={shell.email}>{syncedLabel(t, link.lastSyncedAt)}</p>
              </div>
            </div>

            <p className={styles.note}>{libraryNote(t, link, steam.ownedCount)}</p>
            <p className={styles.note}>
              {wishlistNote(t, link, steam.wishlistCount)}
            </p>

            <p className={styles.groupLabel}>{t("account.integrations.gamesFeed")}</p>
            <div className={styles.chips}>
              {MODE_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  active={steam.mode === option.value}
                  onClick={() => steam.setMode(option.value)}
                >
                  {t(option.labelKey)}
                </FilterChip>
              ))}
            </div>
            <p className={styles.note}>
              {t("account.integrations.feedNote")}
            </p>

            <div className={shell.actions}>
              <Button
                type="button"
                variant={ButtonVariant.Soft}
                size={ButtonSize.Sm}
                disabled={steam.busy}
                onClick={() => void onSync()}
              >
                {steam.busy
                  ? t("account.integrations.working")
                  : t("account.integrations.syncNow")}
              </Button>
              {link.profileUrl ? (
                <Button
                  href={link.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant={ButtonVariant.Soft}
                  size={ButtonSize.Sm}
                >
                  {t("account.integrations.steamProfile")}
                </Button>
              ) : null}
              <Button
                type="button"
                variant={ButtonVariant.Dark}
                size={ButtonSize.Sm}
                disabled={steam.busy}
                onClick={() => void onDisconnect()}
              >
                {t("account.integrations.disconnect")}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className={styles.note}>
              {t("account.integrations.connectNote")}
            </p>
            <div className={shell.actions}>
              <Button
                type="button"
                variant={ButtonVariant.Accent}
                size={ButtonSize.Sm}
                onClick={() => window.location.assign("/api/steam/connect")}
              >
                {t("account.integrations.connect")}
              </Button>
            </div>
          </>
        )}
      </section>

      <section className={shell.panel}>
        <h2 className={shell.panelTitle}>{t("account.integrations.discord")}</h2>
        <div className={shell.actions}>
          <Button
            type="button"
            variant={ButtonVariant.Soft}
            size={ButtonSize.Sm}
            disabled
          >
            {t("account.integrations.discordSoon")}
          </Button>
        </div>
      </section>
    </AccountShell>
  );
}
