"use client";

import { useT } from "@/features/i18n";
import { AccountShell } from "@/features/account/components/AccountShell";
import { IgnoredGamesSection } from "@/features/account/components/IgnoredGamesSection";

export function AccountIgnoredPage() {
  const t = useT();
  return (
    <AccountShell title={t("account.ignored.title")}>
      <IgnoredGamesSection />
    </AccountShell>
  );
}
