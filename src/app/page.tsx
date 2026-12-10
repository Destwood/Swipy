import Image from "next/image";
import { getT } from "@/features/i18n/server";
import { HERO_IMG } from "@/features/games/data/games";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { HomeFindGame } from "@/features/shell/components/HomeFindGame";
import { HomeInfiniteMode } from "@/features/shell/components/HomeInfiniteMode";
import { SwipyLogo } from "@/features/shell/components/SwipyLogo";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import styles from "./page.module.css";

export default async function HomePage() {
  const t = await getT();

  return (
    <div className={styles.root} data-theme-scope="dark">
      <Image
        src={HERO_IMG}
        alt={t("home.heroAlt")}
        fill
        priority
        className={styles.heroImage}
        sizes="100vw"
      />

      <div aria-hidden className={styles.radialOverlay} />

      <div aria-hidden className={styles.bottomGradient} />

      <AppTopBar />

      <div className={styles.content}>
        <SwipyLogo size="hero" />

        <p className={styles.tagline}>{t("home.tagline")}</p>

        <div className={styles.actions}>
          <div className={styles.primaryRow}>
            <HomeFindGame />
            <HomeInfiniteMode />
          </div>
          <Button href="/session/join" variant={ButtonVariant.Dark}>
            {t("home.joinLobby")}
          </Button>
        </div>
      </div>
    </div>
  );
}
