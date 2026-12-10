"use client";

import { useState } from "react";
import ArrowRightIcon from "@/assets/icons/arrow-right.svg";
import { useT } from "@/features/i18n";
import { UseInSessionDialog } from "@/features/session/components/UseInSessionDialog";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import styles from "@/app/page.module.css";

export function HomeFindGame() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={ButtonVariant.Accent}
        onClick={() => setOpen(true)}
      >
        {t("home.findGame")}
        <ArrowRightIcon
          width={16}
          height={16}
          className={styles.primaryIcon}
          aria-hidden
        />
      </Button>
      <UseInSessionDialog
        open={open}
        source="home"
        onClose={() => setOpen(false)}
      />
    </>
  );
}
