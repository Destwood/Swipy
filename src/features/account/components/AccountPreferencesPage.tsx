"use client";

import { useT } from "@/features/i18n";
import { CustomCursorToggle } from "@/features/custom-cursor";
import { AccountShell } from "@/features/account/components/AccountShell";
import { IgnoreListSection } from "@/features/account/components/IgnoreListSection";
import shell from "@/features/account/components/AccountShell.module.css";
import { useSteamOpenPreference } from "@/features/games/lib/use-steam-open-preference";
import { PreferenceToggle } from "@/shared/ui/PreferenceToggle";

export function AccountPreferencesPage() {
  const t = useT();
  const steam = useSteamOpenPreference();

  return (
    <AccountShell title={t("account.preferences.title")}>
      <section className={shell.panel}>
        <h2 className={shell.panelTitle}>{t("account.preferences.display")}</h2>
        <CustomCursorToggle />
      </section>

      <section className={shell.panel}>
        <h2 className={shell.panelTitle}>{t("account.preferences.ignoreList")}</h2>
        <IgnoreListSection />
      </section>

      <section className={shell.panel}>
        <h2 className={shell.panelTitle}>{t("account.preferences.steamLinks")}</h2>
        {steam.ready ? (
          <PreferenceToggle
            label={t("auth.openInSteam")}
            checked={steam.openInSteam}
            onChange={steam.setOpenInSteam}
          />
        ) : null}
      </section>
    </AccountShell>
  );
}
