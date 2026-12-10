"use client";

import { useState } from "react";
import { useT } from "@/features/i18n";
import { InfiniteModeDialog } from "@/features/session/components/InfiniteModeDialog";
import { Button, ButtonVariant } from "@/shared/ui/Button";

export function HomeInfiniteMode() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={ButtonVariant.Dark}
        onClick={() => setOpen(true)}
      >
        {t("home.infiniteMode")}
      </Button>
      <InfiniteModeDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
