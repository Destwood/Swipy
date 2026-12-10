import { tc } from "@/features/i18n";
import { SEED_IGDB_IDS } from "@/features/decks/data/decks";
import { type Game } from "@/features/games/data/games";
import {
  fetchCachedGamesFromDb,
  upsertCachedGamesToDb,
} from "@/features/games/lib/cached-games-db";

const LIBRARY_KEY = "swipy.gamesLibrary";
const SEED_HYDRATE_KEY = "swipy.seedIgdb.v7";

function readLibrary(): Record<string, Game> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Game>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLibrary(map: Record<string, Game>) {
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(map));
}

function purgeLegacyUnsplashSeeds(map: Record<string, Game>) {
  let changed = false;
  for (const [id, game] of Object.entries(map)) {
    const isLegacySlug = !id.startsWith("igdb-") && !id.startsWith("rawg-");
    const isUnsplash = game.image.includes("unsplash.com");
    if (isLegacySlug && isUnsplash) {
      delete map[id];
      changed = true;
    }
  }
  return changed;
}

/** @deprecated no-op — seed games hydrate from IGDB. */
export function ensureSeedLibrary() {
  const map = readLibrary();
  if (purgeLegacyUnsplashSeeds(map)) writeLibrary(map);
}

export function upsertGames(games: Game[]) {
  const map = readLibrary();
  for (const game of games) {
    map[game.id] = game;
  }
  writeLibrary(map);
  void upsertCachedGamesToDb(games);
}

export function listLibraryGames(): Game[] {
  ensureSeedLibrary();
  return Object.values(readLibrary()).sort((a, b) =>
    a.title.localeCompare(b.title),
  );
}

export function getLibraryGameById(id: string): Game | undefined {
  ensureSeedLibrary();
  return readLibrary()[id];
}

export function getLibraryGamesByIds(ids: string[]): Game[] {
  return ids
    .map((id) => getLibraryGameById(id))
    .filter((g): g is Game => g !== undefined);
}

const steamLookupAttempted = new Set<string>();

export async function ensureGamesInLibrary(ids: string[]): Promise<Game[]> {
  const library = readLibrary();
  const present = new Set<string>();
  const staleSteamIds: string[] = [];

  for (const id of ids) {
    const game = library[id];
    if (!game) continue;
    present.add(id);
    if (
      id.startsWith("igdb-") &&
      !game.steamAppId &&
      !steamLookupAttempted.has(id)
    ) {
      staleSteamIds.push(id);
    }
  }

  let missing = ids.filter((id) => !present.has(id));

  if (missing.length > 0) {
    const fromDb = await fetchCachedGamesFromDb(missing);
    if (fromDb.length > 0) {
      upsertGames(fromDb);
      for (const game of fromDb) {
        present.add(game.id);
        if (
          game.id.startsWith("igdb-") &&
          !game.steamAppId &&
          !steamLookupAttempted.has(game.id)
        ) {
          staleSteamIds.push(game.id);
        }
      }
      missing = ids.filter((id) => !present.has(id));
    }
  }

  for (const id of staleSteamIds) steamLookupAttempted.add(id);

  const igdbIds = [
    ...new Set(
      [...missing, ...staleSteamIds]
        .map((id) => (id.startsWith("igdb-") ? Number(id.slice(5)) : NaN))
        .filter((n) => Number.isFinite(n) && n > 0),
    ),
  ];
  const remoteIds = [
    ...igdbIds.map(String),
    ...new Set(missing.filter((id) => /^steam-\d+$/.test(id))),
  ];

  for (let i = 0; i < remoteIds.length; i += 50) {
    const chunk = remoteIds.slice(i, i + 50);
    try {
      const res = await fetch(`/api/games/by-ids?ids=${chunk.join(",")}`);
      const data = (await res.json()) as { results?: Game[] };
      if (res.ok && data.results?.length) upsertGames(data.results);
    } catch {
      // Keep whatever is already cached.
    }
  }

  return getLibraryGamesByIds(ids);
}

function missingSeedIds(): number[] {
  const map = readLibrary();
  return SEED_IGDB_IDS.filter((id) => !map[`igdb-${id}`]);
}

/** Pull canonical seed games (covers + metadata) from IGDB into local library. */
export async function hydrateSeedGamesFromIgdb(): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (typeof window === "undefined") return { ok: false, error: "ssr" };

  ensureSeedLibrary();
  const missing = missingSeedIds();
  const already = localStorage.getItem(SEED_HYDRATE_KEY) === "1";
  if (already && missing.length === 0) return { ok: true };

  try {
    const ids = missing.length > 0 ? missing : [...SEED_IGDB_IDS];
    const res = await fetch(`/api/games/by-ids?ids=${ids.join(",")}`);
    const data = (await res.json()) as { results?: Game[]; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error ?? tc("catalog.loadFailed") };
    }
    const games = data.results ?? [];
    if (games.length > 0) upsertGames(games);
    if (missingSeedIds().length === 0) {
      localStorage.setItem(SEED_HYDRATE_KEY, "1");
    }
    return { ok: true };
  } catch {
    return { ok: false, error: tc("catalog.networkError") };
  }
}
