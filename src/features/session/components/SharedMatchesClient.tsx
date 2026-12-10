"use client";

import { intlLocale, useLocale, useT } from "@/features/i18n";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { MatchResultsPageSkeleton } from "@/features/session/components/skeletons/MatchResultsPageSkeleton";
import type { Game } from "@/features/games/data/games";
import {
  ensureSeedLibrary,
  getLibraryGameById,
  upsertGames,
} from "@/features/games/lib/game-library";
import { MatchGameRow } from "@/features/session/components/MatchGameRow";
import {
  buildAgreementSections,
  type AgreementSection,
} from "@/features/session/lib/match-results";
import {
  decodeShareMatchesToken,
  formatShareExpiry,
  isShareMatchesExpired,
  type ShareMatchesPayload,
} from "@/features/session/lib/share-matches";
import { Button, ButtonVariant } from "@/shared/ui/Button";
import styles from "@/features/session/components/SessionMatchesClient.module.css";

export function SharedMatchesClient() {
  const t = useT();
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const [payload, setPayload] = useState<ShareMatchesPayload | null>(null);
  const [sections, setSections] = useState<AgreementSection[]>([]);
  const [soloGames, setSoloGames] = useState<Game[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const token = searchParams.get("d")?.trim() ?? "";
      if (!token) {
        setError(t("results.share.missing"));
        setReady(true);
        return;
      }

      const decoded = decodeShareMatchesToken(token);
      if (!decoded) {
        setError(t("results.share.invalid"));
        setReady(true);
        return;
      }
      if (isShareMatchesExpired(decoded)) {
        setError(t("results.share.expired"));
        setPayload(decoded);
        setReady(true);
        return;
      }

      ensureSeedLibrary();
      let games = decoded.ids
        .map((id) => getLibraryGameById(id))
        .filter((g): g is Game => Boolean(g));

      const missing = decoded.ids.filter((id) => !getLibraryGameById(id));
      const igdbIds = missing
        .map((id) => id.replace(/^igdb-/, ""))
        .filter((id) => /^(steam-)?\d+$/.test(id));
      if (igdbIds.length > 0) {
        try {
          const res = await fetch(
            `/api/games/by-ids?ids=${encodeURIComponent(igdbIds.join(","))}`,
          );
          if (res.ok) {
            const data = (await res.json()) as { results?: Game[] };
            if (data.results?.length) {
              upsertGames(data.results);
              games = decoded.ids
                .map((id) => getLibraryGameById(id))
                .filter((g): g is Game => Boolean(g));
            }
          }
        } catch {
          /* keep whatever we have locally */
        }
      }

      if (cancelled) return;
      setPayload(decoded);

      const isSolo = decoded.members <= 1;
      if (isSolo) {
        setSoloGames(games);
        setSections([]);
      } else {
        const likes: Record<string, number> = {};
        for (const game of games) {
          likes[game.id] = decoded.likes[game.id] ?? 0;
        }
        setSections(buildAgreementSections(likes, decoded.members));
        setSoloGames([]);
      }

      if (games.length === 0) {
        setError(t("results.share.loadGames"));
      }
      setReady(true);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  if (!ready) {
    return (
      <MatchResultsPageSkeleton
        eyebrow={t("results.sharedResults")}
        title={t("results.matches")}
        subtitle={t("results.loadingShared")}
      />
    );
  }

  const isSolo = (payload?.members ?? 0) <= 1;
  const hasGames =
    soloGames.length > 0 || sections.some((s) => s.games.length > 0);

  return (
    <div className={styles.root}>
      <AppTopBar />

      <div className={styles.scroll}>
        <div className={styles.page}>
          <div className={styles.header}>
            <p className={styles.eyebrow}>{t("results.sharedResults")}</p>
            <h1 className={styles.title}>{t("results.matches")}</h1>
            <p className={styles.subtitle}>
              {payload && !isShareMatchesExpired(payload)
                ? t("results.sharedSnapshot", {
                    date: formatShareExpiry(payload.exp, intlLocale(locale)),
                  })
                : t("results.sharedGeneric")}
            </p>
          </div>

          {error ? <p className={styles.error}>{error}</p> : null}

          {isSolo && soloGames.length > 0 ? (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{t("results.liked")}</h2>
                <span className={styles.sectionMeta}>
                  {t("results.games", { count: soloGames.length })}
                </span>
              </div>
              <ul className={styles.heroList}>
                {soloGames.map((game, index) => (
                  <MatchGameRow
                    key={game.id}
                    game={game}
                    rank={index + 1}
                    variant="hero"
                  />
                ))}
              </ul>
            </section>
          ) : null}

          {!isSolo
            ? sections.map((section, sectionIndex) => (
                <section key={section.tier.key} className={styles.section}>
                  <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>{t("results.tier", { pct: section.tier.minPct })}</h2>
                    <span className={styles.sectionMeta}>
                      {t("results.games", { count: section.games.length })}
                    </span>
                  </div>
                  <ul
                    className={
                      sectionIndex === 0 ? styles.heroList : styles.list
                    }
                  >
                    {section.games.map((ranked, index) => (
                      <MatchGameRow
                        key={ranked.game.id}
                        game={ranked.game}
                        rank={index + 1}
                        variant={sectionIndex === 0 ? "hero" : "compact"}
                        voteMeta={
                          <span className={styles.likeCount}>
                            {t("results.likedOf", { likes: ranked.likes, members: ranked.members })}
                          </span>
                        }
                      />
                    ))}
                  </ul>
                </section>
              ))
            : null}

          {!hasGames && !error ? (
            <p className={styles.empty}>{t("results.noGamesInShare")}</p>
          ) : null}

          <div className={styles.footer}>
            <Button href="/decks" variant={ButtonVariant.Accent}>
              {t("results.browseDecks")}
            </Button>
            <Button href="/" variant={ButtonVariant.Dark}>
              {t("results.home")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
