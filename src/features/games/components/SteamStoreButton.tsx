"use client";

import ExternalIcon from "@/assets/icons/external.svg";
import SteamIcon from "@/assets/icons/steam.svg";
import { useT } from "@/features/i18n";
import { openSteamStore, steamStoreUrl } from "@/features/games/lib/steam";
import styles from "./SteamStoreButton.module.css";

type Props = {
  appId: string;
  size?: "sm" | "md" | "row";
  className?: string;
};

export function SteamStoreButton({ appId, size = "md", className }: Props) {
  const t = useT();
  const icon = size === "sm" ? 12 : size === "md" ? 20 : 15;
  return (
    <a
      href={steamStoreUrl(appId)}
      className={`${styles.root} ${styles[size]}${className ? ` ${className}` : ""}`}
      target="_blank"
      rel="noopener noreferrer"
      title={t("game.openInSteam")}
      aria-label={t("game.openInSteamNewTab")}
      onClick={(e) => {
        e.preventDefault();
        openSteamStore(appId);
      }}
    >
      <SteamIcon
        width={icon}
        height={icon}
        className={styles.icon}
        aria-hidden
      />
      {size === "md" ? t("game.steam") : t("game.openInSteam")}
      {size === "md" ? (
        <ExternalIcon className={styles.external} aria-hidden />
      ) : null}
    </a>
  );
}
