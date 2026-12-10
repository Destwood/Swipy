"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import styles from "./MediaShell.module.css";

const TABS = [
  { href: "/library", label: "Games" },
  { href: "/movies", label: "Movies" },
  { href: "/custom", label: "Custom" },
  { href: "/tiers", label: "Tier lists" },
] as const;

export function MediaTabs() {
  const pathname = usePathname() ?? "";
  return (
    <nav className={styles.tabs} aria-label="Library sections">
      {TABS.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${styles.tab}${active ? ` ${styles.tabActive}` : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MediaShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.root}>
      <AppTopBar />
      <MediaTabs />
      <div className={styles.content}>
        <div className={styles.inner}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          {children}
        </div>
      </div>
    </div>
  );
}
