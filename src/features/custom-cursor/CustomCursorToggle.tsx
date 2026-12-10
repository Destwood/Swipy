"use client";

import { useT } from "@/features/i18n";
import { PreferenceToggle } from "@/shared/ui/PreferenceToggle";
import { useCustomCursorPreference } from "./use-custom-cursor-preference";

/** Menu row for the custom cursor. No-op on touch / coarse pointers. */
export function CustomCursorToggle() {
  const t = useT();
  const { ready, capable, enabled, setEnabled } = useCustomCursorPreference();

  if (!ready || !capable) return null;

  return (
    <PreferenceToggle
      label={t("auth.customCursor")}
      checked={enabled}
      onChange={setEnabled}
    />
  );
}
