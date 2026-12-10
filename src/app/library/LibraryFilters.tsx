"use client";

import { useRef, type KeyboardEvent } from "react";
import CloseIcon from "@/assets/icons/close.svg";
import {
  CATALOG_FILTER_OPTIONS,
  DEFAULT_PLATFORM,
  EMPTY_CATALOG_FILTERS,
  PRICE_MAX,
  PRICE_MIN,
  PRICE_STEP,
  YEAR_MAX,
  YEAR_MIN,
  catalogFiltersActive,
  isPriceRangeActive,
  priceRangeLabel,
  yearRangeLabel,
  type CatalogFilterState,
} from "@/features/games/lib/catalog-filters";
import { genreDisplayLabel } from "@/features/games/lib/genre-label";
import { useT, type MessageKey, type Translate } from "@/features/i18n";
import { FilterChip } from "@/shared/ui/FilterChip";
import type { SteamLibraryMode } from "@/features/steam/lib/library-filter";
import { useSteamConnection } from "@/features/steam/lib/use-steam";
import { RangeSlider } from "./RangeSlider";
import styles from "./LibraryFilters.module.css";

type Segment = { value: string; labelKey: MessageKey };

const PLATFORM_SEGMENTS: (Segment | { value: string; text: string })[] = [
  { value: "All", labelKey: "catalog.any" },
  ...CATALOG_FILTER_OPTIONS.platforms.map((p) => ({
    value: p,
    text: p === "PlayStation" ? "PS" : p,
  })),
];

const MODE_SEGMENTS: Segment[] = [
  { value: "All", labelKey: "catalog.any" },
  ...CATALOG_FILTER_OPTIONS.modes
    .filter((m) => m.value !== "Co-op")
    .map((m) => ({ value: m.value, labelKey: m.labelKey })),
];

const REVIEW_SEGMENTS: Segment[] = [...CATALOG_FILTER_OPTIONS.reviews];
const ERA_SEGMENTS: Segment[] = [...CATALOG_FILTER_OPTIONS.eras];
const MULTI_OPTIONS: readonly Segment[] = CATALOG_FILTER_OPTIONS.multi;
const VIBE_OPTIONS: readonly Segment[] = CATALOG_FILTER_OPTIONS.vibes;
const GENRE_OPTIONS: readonly string[] = CATALOG_FILTER_OPTIONS.genres;

type SegmentOption = Segment | { value: string; text: string };

function segmentText(t: Translate, option: SegmentOption): string {
  return "text" in option ? option.text : t(option.labelKey);
}

function toggleValue(current: string, next: string): string {
  return current === next ? "All" : next;
}

function toggleIn(list: readonly string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

function optionLabel(
  t: Translate,
  options: readonly Segment[],
  value: string,
): string {
  const found = options.find((o) => o.value === value);
  return found ? t(found.labelKey) : value;
}

function modeLabel(t: Translate, value: string): string {
  return optionLabel(t, CATALOG_FILTER_OPTIONS.modes, value);
}

function playersLabel(t: Translate, value: string): string {
  return optionLabel(t, CATALOG_FILTER_OPTIONS.players, value);
}

export function activeFilterCount(filters: CatalogFilterState): number {
  return (
    [
      filters.genre !== "All",
      filters.mode !== "All",
      filters.players !== "All",
      filters.platform !== DEFAULT_PLATFORM,
      filters.crossplayOnly,
      isPriceRangeActive(filters),
      filters.onSale,
      filters.reviews !== "any",
      filters.era !== "any",
      filters.deck,
    ].filter(Boolean).length +
    filters.multi.length +
    filters.vibe.length
  );
}

export type ActiveChip = { key: string; label: string; onRemove?: () => void };

export function buildActiveChips(
  t: Translate,
  filters: CatalogFilterState,
  onChange: (next: CatalogFilterState) => void,
): ActiveChip[] {
  const chips: ActiveChip[] = [];
  if (filters.platform === DEFAULT_PLATFORM) {
    chips.push({ key: "platform", label: DEFAULT_PLATFORM });
  } else {
    chips.push({
      key: "platform",
      label:
        filters.platform === "All"
          ? t("catalog.chips.allPlatforms")
          : filters.platform,
      onRemove: () => onChange({ ...filters, platform: DEFAULT_PLATFORM }),
    });
  }
  if (filters.mode !== "All") {
    chips.push({
      key: "mode",
      label: modeLabel(t, filters.mode),
      onRemove: () => onChange({ ...filters, mode: "All", players: "All" }),
    });
  }
  if (filters.players !== "All") {
    chips.push({
      key: "players",
      label: playersLabel(t, filters.players),
      onRemove: () => onChange({ ...filters, players: "All" }),
    });
  }
  for (const key of filters.multi) {
    chips.push({
      key: `multi-${key}`,
      label: optionLabel(t, MULTI_OPTIONS, key),
      onRemove: () => onChange({ ...filters, multi: toggleIn(filters.multi, key) }),
    });
  }
  for (const key of filters.vibe) {
    chips.push({
      key: `vibe-${key}`,
      label: optionLabel(t, VIBE_OPTIONS, key),
      onRemove: () => onChange({ ...filters, vibe: toggleIn(filters.vibe, key) }),
    });
  }
  if (isPriceRangeActive(filters)) {
    chips.push({
      key: "price",
      label: priceRangeLabel(t, filters.priceMin, filters.priceMax),
      onRemove: () =>
        onChange({ ...filters, priceMin: PRICE_MIN, priceMax: PRICE_MAX }),
    });
  }
  if (filters.onSale) {
    chips.push({
      key: "sale",
      label: t("catalog.chips.onSale"),
      onRemove: () => onChange({ ...filters, onSale: false }),
    });
  }
  if (filters.reviews !== "any") {
    chips.push({
      key: "reviews",
      label: optionLabel(t, REVIEW_SEGMENTS, filters.reviews),
      onRemove: () => onChange({ ...filters, reviews: "any" }),
    });
  }
  if (filters.era !== "any") {
    chips.push({
      key: "era",
      label:
        filters.era === "range"
          ? yearRangeLabel(filters.yearMin, filters.yearMax)
          : optionLabel(t, ERA_SEGMENTS, filters.era),
      onRemove: () =>
        onChange({ ...filters, era: "any", yearMin: YEAR_MIN, yearMax: YEAR_MAX }),
    });
  }
  if (filters.deck) {
    chips.push({
      key: "deck",
      label: t("catalog.chips.steamDeck"),
      onRemove: () => onChange({ ...filters, deck: false }),
    });
  }
  if (filters.genre !== "All") {
    chips.push({
      key: "genre",
      label: genreDisplayLabel(t, filters.genre),
      onRemove: () => onChange({ ...filters, genre: "All" }),
    });
  }
  if (filters.crossplayOnly) {
    chips.push({
      key: "crossplay",
      label: t("catalog.chips.crossplay"),
      onRemove: () => onChange({ ...filters, crossplayOnly: false }),
    });
  }
  return chips;
}

function SwitchRow({
  title,
  hint,
  checked,
  onToggle,
}: {
  title: string;
  hint: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={styles.switchRow}
      onClick={onToggle}
    >
      <span className={styles.switchText}>
        <span className={styles.switchTitle}>{title}</span>
        <span className={styles.switchHint}>{hint}</span>
      </span>
      <span
        className={`${styles.switchTrack} ${checked ? styles.switchTrackOn : ""}`}
        aria-hidden
      >
        <span className={styles.switchThumb} />
      </span>
    </button>
  );
}

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: SegmentOption[];
  onChange: (next: string) => void;
}) {
  const t = useT();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasSelected = options.some((o) => o.value === value);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    const step = keys[e.key];
    if (!step) return;
    e.preventDefault();
    const current = Math.max(
      0,
      options.findIndex((o) => o.value === value),
    );
    const next = (current + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      className={styles.segmented}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[i] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!hasSelected && i === 0) ? 0 : -1}
            className={`${styles.segment} ${selected ? styles.segmentActive : ""}`}
            onClick={() => onChange(option.value)}
          >
            {segmentText(t, option)}
          </button>
        );
      })}
    </div>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles.pinIcon}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 17v5" />
      <path d="M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6Z" />
    </svg>
  );
}

type PanelProps = {
  filters: CatalogFilterState;
  onFiltersChange: (next: CatalogFilterState) => void;
  docked: boolean;
  canPin: boolean;
  onTogglePin: () => void;
  onClose?: () => void;
  doneLabel?: string;
};

export function FiltersPanel({
  filters,
  onFiltersChange,
  docked,
  canPin,
  onTogglePin,
  onClose,
  doneLabel,
}: PanelProps) {
  const t = useT();
  const steam = useSteamConnection();
  const steamOnly = filters.platform === DEFAULT_PLATFORM;
  const dirty = catalogFiltersActive(filters);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>{t("catalog.panel.title")}</span>
        <div className={styles.headerActions}>
          {dirty ? (
            <button
              type="button"
              className={styles.textButton}
              onClick={() => onFiltersChange(EMPTY_CATALOG_FILTERS)}
            >
              {t("catalog.panel.reset")}
            </button>
          ) : null}
          {canPin ? (
            <button
              type="button"
              className={`${styles.textButton} ${docked ? styles.pinned : ""}`}
              aria-pressed={docked}
              onClick={onTogglePin}
            >
              <PinIcon />
              {docked ? t("catalog.panel.unpin") : t("catalog.panel.pin")}
            </button>
          ) : null}
          {onClose ? (
            <button
              type="button"
              className={styles.closeButton}
              aria-label={t("catalog.panel.close")}
              onClick={onClose}
            >
              <CloseIcon className={styles.closeIcon} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.scroll}>

        {steam.ready && steam.link ? (
          <label className={styles.section}>
            <span className={styles.sectionLabel}>{t("catalog.panel.steamLibrary")}</span>
            <select
              className={styles.steamSelect}
              value={steam.mode}
              onChange={(event) => steam.setMode(event.target.value as SteamLibraryMode)}
            >
              <option value="all">{t("catalog.panel.steamAll")}</option>
              <option value="hide-owned">
                {t("account.integrations.modeHideOwned")}
              </option>
              <option value="only-owned">
                {t("account.integrations.modeOnlyOwned")}
              </option>
              <option value="only-wishlist">
                {t("account.integrations.modeOnlyWishlist")}
              </option>
            </select>
          </label>
        ) : null}
        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.genre")}</span>
          <div className={styles.chips}>
            {GENRE_OPTIONS.map((genre) => (
              <FilterChip
                key={genre}
                active={filters.genre === genre}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    genre: toggleValue(filters.genre, genre),
                  })
                }
              >
                {genreDisplayLabel(t, genre)}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.play")}</span>
          <Segmented
            label={t("catalog.panel.playMode")}
            value={filters.mode === "Co-op" ? "All" : filters.mode}
            options={MODE_SEGMENTS}
            onChange={(mode) =>
              onFiltersChange({
                ...filters,
                mode,
                players: "All",
                multi: mode === "Single" ? [] : filters.multi,
              })
            }
          />
          {filters.mode !== "Single" ? (
            <div className={styles.chips}>
              {MULTI_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  active={filters.multi.includes(option.value)}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      multi: toggleIn(filters.multi, option.value),
                    })
                  }
                >
                  {t(option.labelKey)}
                </FilterChip>
              ))}
            </div>
          ) : null}
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.mood")}</span>
          <div className={styles.chips}>
            {VIBE_OPTIONS.map((option) => (
              <FilterChip
                key={option.value}
                active={filters.vibe.includes(option.value)}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    vibe: toggleIn(filters.vibe, option.value),
                  })
                }
              >
                {t(option.labelKey)}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <RangeSlider
            label={t("catalog.panel.price")}
            title={t("catalog.panel.price")}
            format={(low, high) => priceRangeLabel(t, low, high)}
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={PRICE_STEP}
            low={filters.priceMin}
            high={filters.priceMax}
            onChange={(priceMin, priceMax) =>
              onFiltersChange({ ...filters, priceMin, priceMax })
            }
          />
          <SwitchRow
            title={t("catalog.panel.onSale")}
            hint={t("catalog.panel.onSaleHint")}
            checked={filters.onSale}
            onToggle={() => onFiltersChange({ ...filters, onSale: !filters.onSale })}
          />
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.reviews")}</span>
          <Segmented
            label={t("catalog.panel.reviewScore")}
            value={filters.reviews}
            options={REVIEW_SEGMENTS}
            onChange={(reviews) => onFiltersChange({ ...filters, reviews })}
          />
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.released")}</span>
          <Segmented
            label={t("catalog.panel.releasePeriod")}
            value={filters.era === "range" ? "" : filters.era}
            options={ERA_SEGMENTS}
            onChange={(era) =>
              onFiltersChange({
                ...filters,
                era,
                yearMin: YEAR_MIN,
                yearMax: YEAR_MAX,
              })
            }
          />
          <RangeSlider
            label={t("catalog.panel.releaseYear")}
            format={(low, high) =>
              filters.era === "month" || filters.era === "upcoming"
                ? optionLabel(t, ERA_SEGMENTS, filters.era)
                : yearRangeLabel(low, high)
            }
            min={YEAR_MIN}
            max={YEAR_MAX}
            step={1}
            low={filters.yearMin}
            high={filters.yearMax}
            disabled={filters.era === "month" || filters.era === "upcoming"}
            onChange={(yearMin, yearMax) =>
              onFiltersChange({
                ...filters,
                yearMin,
                yearMax,
                era: yearMin === YEAR_MIN && yearMax === YEAR_MAX ? "any" : "range",
              })
            }
          />
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t("catalog.panel.platform")}</span>
          <Segmented
            label={t("catalog.panel.platform")}
            value={filters.platform}
            options={PLATFORM_SEGMENTS}
            onChange={(platform) => onFiltersChange({ ...filters, platform })}
          />
          {!steamOnly ? (
            <p className={styles.platformNote}>
              {t("catalog.panel.platformNote")}
            </p>
          ) : null}
        </div>

        <SwitchRow
          title={t("catalog.panel.steamDeck")}
          hint={t("catalog.panel.steamDeckHint")}
          checked={filters.deck}
          onToggle={() => onFiltersChange({ ...filters, deck: !filters.deck })}
        />

        <SwitchRow
          title={t("catalog.panel.crossplay")}
          hint={t("catalog.panel.crossplayHint")}
          checked={filters.crossplayOnly}
          onToggle={() =>
            onFiltersChange({ ...filters, crossplayOnly: !filters.crossplayOnly })
          }
        />
      </div>

      {onClose && doneLabel ? (
        <div className={styles.footer}>
          <button type="button" className={styles.doneButton} onClick={onClose}>
            {doneLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
