export const TIERS = ["S", "A", "B", "C", "D"] as const;
export type Tier = (typeof TIERS)[number];
export type TierAssignments = Record<string, Tier>;

export const TIER_LIST_KEY = "swipy.tierList";

function isTier(value: unknown): value is Tier {
  return typeof value === "string" && (TIERS as readonly string[]).includes(value);
}

export function parseTierAssignments(raw: string | null): TierAssignments {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const result: TierAssignments = {};
    for (const [id, tier] of Object.entries(parsed)) {
      if (isTier(tier)) result[id] = tier;
    }
    return result;
  } catch {
    return {};
  }
}

export function assignTier(
  assignments: TierAssignments,
  id: string,
  tier: Tier | null,
): TierAssignments {
  const next = { ...assignments };
  if (tier === null) delete next[id];
  else next[id] = tier;
  return next;
}

export function groupByTier<T extends { id: string }>(
  items: T[],
  assignments: TierAssignments,
) {
  const tiers = Object.fromEntries(TIERS.map((tier) => [tier, [] as T[]])) as Record<
    Tier,
    T[]
  >;
  const unranked: T[] = [];
  for (const item of items) {
    const tier = assignments[item.id];
    if (tier) tiers[tier].push(item);
    else unranked.push(item);
  }
  return { tiers, unranked };
}
