"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import StarIcon from "@/assets/icons/star.svg";
import { AuthMenu } from "@/features/auth/components/AuthMenu";
import { LanguageSwitcher, useT } from "@/features/i18n";
import { ThemeToggle } from "@/features/theme";
import { SwipyLogo } from "./SwipyLogo";
import styles from "./AppTopBar.module.css";

const NAV = [
  {
    href: "/decks",
    labelKey: "nav.decks",
    match: (path: string) => path.startsWith("/decks"),
  },
  {
    href: "/library",
    labelKey: "nav.games",
    match: (path: string) => path.startsWith("/library"),
  },
] as const;

export function AppTopBar() {
  const t = useT();
  const pathname = usePathname() ?? "";

  return (
    <div className={styles.root}>
      <div className={styles.left}>
        <SwipyLogo size="bar" />
        <ThemeToggle />
        <nav className={styles.nav} aria-label={t("nav.primary")}>
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {t(item.labelKey)}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className={styles.right}>
        <Link
          href="/liked"
          className={styles.likedLink}
          aria-label={t("nav.favorites")}
        >
          <StarIcon className={styles.likedIcon} aria-hidden />
          <span className={styles.likedLabel}>{t("nav.favorites")}</span>
        </Link>
        <LanguageSwitcher />
        <AuthMenu />
      </div>
    </div>
  );
}
