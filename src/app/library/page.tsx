"use client";

import { useSyncExternalStore } from "react";
import {
  LibraryCatalog,
  LibraryGridSkeleton,
} from "@/features/games/components/LibraryCatalog";
import { MediaTabs } from "@/features/media/components/MediaShell";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import styles from "./page.module.css";

function subscribeNoop() {
  return () => {};
}

export default function LibraryPage() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  return (
    <div className={styles.root}>
      <AppTopBar />
      <MediaTabs />
      {mounted ? <LibraryCatalog syncUrl /> : (
        <div className={styles.content}>
          <div className={styles.inner}>
            <div aria-hidden className="h-[9rem]" />
            <LibraryGridSkeleton />
          </div>
        </div>
      )}
    </div>
  );
}
