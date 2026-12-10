"use client";

import { useEffect, useMemo, useState } from "react";
import { SAMPLE_MOVIES } from "@/features/media/data/movies";
import { listLibraryGames } from "@/features/games/lib/game-library";
import { CUSTOM_ENTRIES_KEY, parseCustomEntries } from "@/features/media/lib/custom-entries";
import {
  TIERS,
  TIER_LIST_KEY,
  assignTier,
  groupByTier,
  parseTierAssignments,
  type Tier,
} from "@/features/media/lib/tier-list";
import { useStoredValue } from "@/features/media/lib/use-stored-value";
import styles from "./TierListBoard.module.css";

const MAX_LIBRARY_ITEMS = 60;

export function TierListBoard() {
  const [rawTiers, writeTiers] = useStoredValue(TIER_LIST_KEY);
  const [rawCustom] = useStoredValue(CUSTOM_ENTRIES_KEY);
  const [selected, setSelected] = useState<string | null>(null);
  const [library, setLibrary] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    setLibrary(
      listLibraryGames()
        .slice(0, MAX_LIBRARY_ITEMS)
        .map((game) => ({ id: game.id, title: game.title })),
    );
  }, []);
  const assignments = useMemo(() => parseTierAssignments(rawTiers), [rawTiers]);

  const items = useMemo(() => {
    const custom = parseCustomEntries(rawCustom).map((entry) => ({
      id: entry.id,
      title: entry.title,
    }));
    const movies = SAMPLE_MOVIES.map((movie) => ({
      id: movie.id,
      title: movie.title,
    }));
    return [...custom, ...library, ...movies];
  }, [rawCustom, library]);

  const { tiers, unranked } = groupByTier(items, assignments);

  function place(tier: Tier | null) {
    if (!selected) return;
    writeTiers(JSON.stringify(assignTier(assignments, selected, tier)));
    setSelected(null);
  }

  function chip(item: { id: string; title: string }) {
    const active = selected === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className={`${styles.chip}${active ? ` ${styles.chipActive}` : ""}`}
        aria-pressed={active}
        onClick={() => setSelected(active ? null : item.id)}
      >
        {item.title}
      </button>
    );
  }

  return (
    <>
      <p className={styles.hint}>
        Pick an item, then pick a tier to place it. Games come from your local
        library, movies are the static sample, custom entries are your own.
        Saved only in this browser.
      </p>
      <div className={styles.board}>
        {TIERS.map((tier) => (
          <div key={tier} className={styles.row}>
            <button
              type="button"
              className={styles.label}
              disabled={!selected}
              aria-label={`Place in tier ${tier}`}
              onClick={() => place(tier)}
            >
              {tier}
            </button>
            <div className={styles.items} data-testid={`tier-${tier}`}>
              {tiers[tier].map(chip)}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.poolHead}>
        <h2 className={styles.poolTitle}>Unranked</h2>
        <button
          type="button"
          className={styles.clear}
          disabled={!selected || !assignments[selected]}
          onClick={() => place(null)}
        >
          Move selected back to unranked
        </button>
      </div>
      <div className={styles.items} data-testid="tier-unranked">
        {unranked.map(chip)}
      </div>
    </>
  );
}
