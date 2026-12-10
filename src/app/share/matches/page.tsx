import { getT } from "@/features/i18n/server";
import { Suspense } from "react";
import { SharedMatchesClient } from "@/features/session/components/SharedMatchesClient";
import { MatchResultsPageSkeleton } from "@/features/session/components/skeletons/MatchResultsPageSkeleton";
import styles from "@/app/session/matches/page.module.css";

export default async function ShareMatchesPage() {
  const t = await getT();
  return (
    <div className={styles.root}>
      <Suspense
        fallback={
          <MatchResultsPageSkeleton
            eyebrow={t("results.sharedResults")}
            title={t("results.matches")}
            subtitle={t("results.loadingShared")}
          />
        }
      >
        <SharedMatchesClient />
      </Suspense>
    </div>
  );
}
