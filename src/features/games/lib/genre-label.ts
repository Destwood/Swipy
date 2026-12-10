import type { Game } from "@/features/games/data/games";
import type { MessageKey, Translate } from "@/features/i18n";

/** Short display labels for noisy IGDB genre names. */
export function normalizeGenreLabel(raw: string): string {
  const t = raw.trim();
  if (
    /^role[-\s]?playing/i.test(t) ||
    /\(RPG\)$/i.test(t) ||
    t.toUpperCase() === "RPG"
  ) {
    return "RPG";
  }
  if (/^platform/i.test(t)) return "Platform";
  return t;
}

export function gameHasGenre(game: Game, filterLabel: string): boolean {
  if (filterLabel === "All") return true;
  return game.genres.some((g) => normalizeGenreLabel(g) === filterLabel);
}

const GENRE_KEYS: Record<string, MessageKey> = {
  All: "genres.all",
  Action: "genres.action",
  Adventure: "genres.adventure",
  Arcade: "genres.arcade",
  "Card & Board Game": "genres.cardBoard",
  Fighting: "genres.fighting",
  "Hack and slash/Beat 'em up": "genres.hackSlash",
  Indie: "genres.indie",
  MOBA: "genres.moba",
  Music: "genres.music",
  Pinball: "genres.pinball",
  Platform: "genres.platform",
  "Point-and-click": "genres.pointClick",
  Puzzle: "genres.puzzle",
  "Quiz/Trivia": "genres.quiz",
  Racing: "genres.racing",
  "Real Time Strategy (RTS)": "genres.rts",
  RPG: "genres.rpg",
  Shooter: "genres.shooter",
  Simulator: "genres.simulator",
  Sport: "genres.sport",
  Strategy: "genres.strategy",
  Tactical: "genres.tactical",
  "Turn-based strategy (TBS)": "genres.tbs",
  "Visual Novel": "genres.visualNovel",
};

export function genreDisplayLabel(t: Translate, raw: string): string {
  const key = GENRE_KEYS[normalizeGenreLabel(raw)];
  return key ? t(key) : raw;
}

const MODE_KEYS: Record<string, MessageKey> = {
  Single: "catalog.modes.single",
  Multiplayer: "catalog.modes.multiplayer",
  "Co-op": "catalog.modes.coop",
};

export function modeDisplayLabel(t: Translate, raw: string): string {
  const key = MODE_KEYS[raw];
  return key ? t(key) : raw;
}
