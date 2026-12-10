"use client";

import { useT } from "@/features/i18n";
import { openSteamStore } from "@/features/games/lib/steam";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import styles from "./PlayThisButton.module.css";

type Props = {
  steamAppId?: string;
  className?: string;
};

export function PlayThisButton({ steamAppId, className }: Props) {
  const t = useT();
  if (steamAppId) {
    return (
      <Button
        type="button"
        onClick={() => openSteamStore(steamAppId)}
        variant={ButtonVariant.Soft}
        size={ButtonSize.Sm}
        className={className}
      >
        {t("game.playThis")}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      disabled
      variant={ButtonVariant.Dark}
      size={ButtonSize.Sm}
      className={[styles.unavailable, className].filter(Boolean).join(" ")}
      aria-disabled
    >
      {t("game.noSteam")}
    </Button>
  );
}
