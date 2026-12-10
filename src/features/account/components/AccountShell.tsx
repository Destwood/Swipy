"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useT, type MessageKey } from "@/features/i18n";
import { useAuthUser } from "@/features/auth/lib/use-auth-user";
import { AccountContentSkeleton } from "@/features/account/components/AccountContentSkeleton";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import styles from "./AccountShell.module.css";

const NAV: readonly { href: string; labelKey: MessageKey; exact: boolean }[] = [
  { href: "/account", labelKey: "account.nav.profile", exact: true },
  {
    href: "/account/preferences",
    labelKey: "account.nav.preferences",
    exact: false,
  },
  { href: "/account/ignored", labelKey: "account.nav.ignored", exact: false },
  {
    href: "/account/integrations",
    labelKey: "account.nav.integrations",
    exact: false,
  },
];

type Props = {
  title: string;
  children: ReactNode;
};

export function AccountShell({ title, children }: Props) {
  const t = useT();
  const { user, ready } = useAuthUser();
  const router = useRouter();
  const pathname = usePathname() ?? "/account";

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return (
      <div className={styles.root}>
        <AppTopBar />
        <div className={styles.scroll}>
          <div className={styles.page}>
            <nav className={styles.nav} aria-label={t("account.nav.label")}>
              {NAV.map((item) => (
                <span
                  key={item.href}
                  className={`${styles.navLink} opacity-40`}
                  aria-hidden
                >
                  {t(item.labelKey)}
                </span>
              ))}
            </nav>
            <div className={styles.main}>
              <h1 className={styles.title}>{title}</h1>
              <AccountContentSkeleton />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <AppTopBar />
      <div className={styles.scroll}>
        <div className={styles.page}>
          <nav className={styles.nav} aria-label={t("account.nav.label")}>
            {NAV.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink}${active ? ` ${styles.navLinkActive}` : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>

          <div className={styles.main}>
            <h1 className={styles.title}>{title}</h1>
            <div className={styles.body}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
