"use client";

import { intlLocale, useLocale, useT } from "@/features/i18n";
import { useEffect, useState } from "react";
import { AppTopBar } from "@/features/shell/components/AppTopBar";
import { MatchResultsPageSkeleton } from "@/features/session/components/skeletons/MatchResultsPageSkeleton";
import type { Game } from "@/features/games/data/games";
import { openSteamStore } from "@/features/games/lib/steam";
import {
  ensureGamesInLibrary,
  hydrateSeedGamesFromIgdb,
} from "@/features/games/lib/game-library";
import { MatchGameRow } from "@/features/session/components/MatchGameRow";
import { ResultsPageToolbar } from "@/features/session/components/ResultsPageToolbar";
import { VoteBreakdown } from "@/features/session/components/VoteBreakdown";
import { getActiveSession, toUiMember } from "@/features/session/lib/session-context";
import {
  buildAgreementSections,
  countLikesByGame,
  flattenAgreementGames,
  gamesLikedByMember,
  gamesRejectedByMember,
  type AgreementSection,
  type RankedGame,
} from "@/features/session/lib/match-results";
import {
  buildShareMatchesPayload,
  buildShareMatchesUrl,
  encodeShareMatchesToken,
  formatShareExpiry,
} from "@/features/session/lib/share-matches";
import { fetchMembers, fetchVotes } from "@/features/session/lib/sessions";
import { Button, ButtonSize, ButtonVariant } from "@/shared/ui/Button";
import { PageBackLink } from "@/shared/ui/PageBackLink";
import { toast } from "@/shared/ui/toast";
import styles from "./SessionMatchesClient.module.css";

const RESULT_GAME_KEY = "swipy.resultGameId";

export function SessionMatchesClient() {
  const t = useT();
  const { locale } = useLocale();
  const [isSolo, setIsSolo] = useState(false);
  const [liked, setLiked] = useState<Game[]>([]);
  const [sections, setSections] = useState<AgreementSection[]>([]);
  const [rejected, setRejected] = useState<Game[]>([]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [memberCount, setMemberCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState(false);

  useEffect(() => {
    async function load() {
      const active = getActiveSession();
      if (!active) {
        setError(t("results.noActiveSession"));
        setReady(true);
        return;
      }

      const [members, votes] = await Promise.all([
        fetchMembers(active.sessionId),
        fetchVotes(active.sessionId),
      ]);

      await hydrateSeedGamesFromIgdb();
      const voteGameIds = [...new Set(votes.map((vote) => vote.game_id))];
      if (voteGameIds.length > 0) {
        await ensureGamesInLibrary(voteGameIds);
      }

      const counts = countLikesByGame(votes);
      const solo = members.length <= 1;
      setIsSolo(solo);
      setLikeCounts(counts);
      setMemberCount(members.length);

      if (solo) {
        const myLiked = gamesLikedByMember(votes, active.memberId);
        const myRejected = gamesRejectedByMember(votes, active.memberId);
        setLiked(myLiked);
        setRejected(myRejected);
        setSections([]);
      } else {
        const agreement = buildAgreementSections(counts, members.length, {
          members: members.map(toUiMember),
          votes,
        });
        const inAgreement = new Set(
          flattenAgreementGames(agreement).map((g) => g.id),
        );
        setSections(agreement);
        setLiked([]);
        setRejected(
          gamesRejectedByMember(votes, active.memberId, inAgreement),
        );
      }

      setReady(true);
    }

    void load().catch((e) => {
      setError(e instanceof Error ? e.message : t("results.loadFailed"));
      setReady(true);
    });
  }, []);

  const shareGames = isSolo ? liked : flattenAgreementGames(sections);
  const topPick = shareGames[0] ?? rejected[0] ?? null;

  function pickGame(gameId: string) {
    sessionStorage.setItem(RESULT_GAME_KEY, gameId);
  }

  async function shareResults() {
    if (shareGames.length === 0 || shareBusy) return;
    setShareBusy(true);
    setShareHint(null);
    try {
      const payload = buildShareMatchesPayload({
        matches: shareGames,
        likeCounts,
        memberCount,
      });
      const token = encodeShareMatchesToken(payload);
      const url = buildShareMatchesUrl(window.location.origin, token);
      await navigator.clipboard.writeText(url);
      toast(t("results.linkCopied"));
      setShareHint(
        t("results.validUntil", {
          date: formatShareExpiry(payload.exp, intlLocale(locale)),
        }),
      );
    } catch {
      setShareHint(t("results.copyLinkFailed"));
    } finally {
      setShareBusy(false);
    }
  }

  function pickAction(game: Game) {
    if (game.steamAppId) {
      return (
        <Button
          type="button"
          onClick={() => {
            openSteamStore(game.steamAppId!);
          }}
          variant={ButtonVariant.Soft}
          size={ButtonSize.Sm}
        >
          {t("results.playThis")}
        </Button>
      );
    }
    return (
      <Button
        href="/session/result"
        onClick={() => pickGame(game.id)}
        variant={ButtonVariant.Soft}
        size={ButtonSize.Sm}
      >
        {t("results.pick")}
      </Button>
    );
  }

  function renderRankedList(
    games: RankedGame[],
    showStats: boolean,
    variant: "compact" | "hero" = "compact",
  ) {
    return (
      <ul className={variant === "hero" ? styles.heroList : styles.list}>
        {games.map((ranked, index) => (
          <MatchGameRow
            key={ranked.game.id}
            game={ranked.game}
            rank={index + 1}
            variant={variant}
            voteMeta={
              showStats ? (
                <VoteBreakdown
                  voters={ranked.voters}
                  likes={ranked.likes}
                  members={ranked.members}
                />
              ) : null
            }
            action={variant === "hero" ? null : pickAction(ranked.game)}
          />
        ))}
      </ul>
    );
  }

  function renderGameList(
    games: Game[],
    showRank = true,
    variant: "compact" | "hero" = "compact",
    priceAlign: "foot" | "center" = "foot",
  ) {
    return (
      <ul className={variant === "hero" ? styles.heroList : styles.list}>
        {games.map((game, index) => (
          <MatchGameRow
            key={game.id}
            game={game}
            rank={showRank ? index + 1 : undefined}
            variant={variant}
            priceAlign={variant === "compact" ? priceAlign : "foot"}
            action={variant === "hero" ? null : pickAction(game)}
          />
        ))}
      </ul>
    );
  }

  if (!ready) {
    return (
      <MatchResultsPageSkeleton
        backHref="/session/deck"
        backLabel={t("results.backDeck")}
        eyebrow={t("results.yourList")}
        title={t("results.title")}
        subtitle={t("results.subtitleSolo")}
      />
    );
  }

  const hasAny =
    liked.length > 0 || sections.length > 0 || rejected.length > 0;

  return (
    <div className={styles.root}>
      <AppTopBar />

      <div className={styles.scroll}>
        <div className={styles.page}>
          <PageBackLink href="/session/deck">{t("results.backDeck")}</PageBackLink>
          <div className={styles.headerRow}>
            <div className={styles.headerMain}>
              <p className={styles.eyebrow}>
                {isSolo ? t("results.yourList") : t("results.sharedList")}
              </p>
              <h1 className={styles.title}>{isSolo ? t("results.title") : t("results.matches")}</h1>
              <p className={styles.subtitle}>
                {isSolo
                  ? t("results.subtitleSolo")
                  : t("results.subtitleCoop")}
              </p>
            </div>
            {shareGames.length > 0 ? (
              <ResultsPageToolbar
                onCopyLink={() => void shareResults()}
                menuItems={[
                  ...(topPick
                    ? [
                        {
                          label: t("results.continueToResult"),
                          href: "/session/result",
                          onClick: () => pickGame(topPick.id),
                        },
                      ]
                    : []),
                ]}
              />
            ) : null}
          </div>

          {error && <p className={styles.error}>{error}</p>}
          {shareHint ? <p className={styles.shareHint}>{shareHint}</p> : null}

          {!hasAny ? (
            <p className={styles.empty}>
              {isSolo
                ? t("results.noVotesSolo")
                : t("results.noVotesCoop")}
            </p>
          ) : null}

          {isSolo && liked.length > 0 ? (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{t("results.liked")}</h2>
                <span className={styles.sectionMeta}>
                  {t("results.games", { count: liked.length })}
                </span>
              </div>
              {renderGameList(liked, true, "hero")}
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
                  {renderRankedList(
                    section.games,
                    true,
                    sectionIndex === 0 ? "hero" : "compact",
                  )}
                </section>
              ))
            : null}

          {rejected.length > 0 ? (
            <section className={`${styles.section} ${styles.sectionRejected}`}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{t("results.rejected")}</h2>
                <span className={styles.sectionMeta}>
                  {t("results.games", { count: rejected.length })}
                </span>
              </div>
              {renderGameList(rejected, true, "compact", "center")}
            </section>
          ) : null}

          <div className={styles.footer}>
            {topPick && (
              <Button
                href="/session/result"
                onClick={() => pickGame(topPick.id)}
                variant={ButtonVariant.Accent}
              >
                {t("results.continueToResult")}
              </Button>
            )}
            <Button href="/session/deck" variant={ButtonVariant.Dark}>
              {t("results.keepSwiping")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
