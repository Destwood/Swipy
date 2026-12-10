import { getT } from "@/features/i18n/server";
import { Suspense } from "react";
import { InfiniteMatchesClient } from "@/features/session/components/InfiniteMatchesClient";
import { MatchResultsPageSkeleton } from "@/features/session/components/skeletons/MatchResultsPageSkeleton";

export default async function InfiniteMatchesPage() {
  const t = await getT();
  return (
    <Suspense
      fallback={
        <MatchResultsPageSkeleton
          backHref="/infinite"
          backLabel={t("results.backInfinite")}
          eyebrow={t("history.eyebrowInfinite")}
          title={t("results.title")}
          subtitle={t("results.subtitleLatest")}
        />
      }
    >
      <InfiniteMatchesClient />
    </Suspense>
  );
}
