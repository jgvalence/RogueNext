import type { RNG } from "./rng";

const LOOT_RARITIES = ["COMMON", "UNCOMMON", "RARE"] as const;
export type LootRarity = (typeof LOOT_RARITIES)[number];
/** How often a source shows each rarity, in percent. */
export type RarityOdds = Record<LootRarity, number>;

export const RELIC_RARITY_ODDS: RarityOdds = {
  COMMON: 50,
  UNCOMMON: 33,
  RARE: 17,
};

/** Where to look when the pool holds nothing of the drawn rarity. */
const RARITY_FALLBACK: Record<LootRarity, readonly LootRarity[]> = {
  COMMON: ["UNCOMMON", "RARE"],
  UNCOMMON: ["COMMON", "RARE"],
  RARE: ["UNCOMMON", "COMMON"],
};

const RELIC_LOOT_LUCK_BONUS: Record<string, number> = {
  lucky_charm: 2,
};

function weightedPick<T>(
  items: readonly T[],
  getWeight: (item: T) => number,
  rng: RNG
): T {
  const weights = items.map((item) => Math.max(0, getWeight(item)));
  let roll = rng.next() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < items.length; i += 1) {
    roll -= weights[i]!;
    if (roll <= 0) return items[i]!;
  }
  return items[items.length - 1]!;
}

export function getLootLuckBonusFromRelics(relicIds: string[]): number {
  return relicIds.reduce(
    (sum, relicId) => sum + (RELIC_LOOT_LUCK_BONUS[relicId] ?? 0),
    0
  );
}

export function getTotalLootLuck(
  relicIds: string[],
  metaLootLuck: number = 0
): number {
  return (
    Math.max(0, Math.floor(metaLootLuck)) + getLootLuckBonusFromRelics(relicIds)
  );
}

const LUCK_EFFECT: RarityOdds = { COMMON: -0.1, UNCOMMON: 0.15, RARE: 0.3 };

function withLuck(rarity: LootRarity, odds: number, luck: number): number {
  if (luck <= 0) return odds;
  return Math.max(1, Math.round(odds * (1 + LUCK_EFFECT[rarity] * luck)));
}

/**
 * Draws the rarity first, then an item of that rarity: weighing the items one
 * by one would make the odds follow how many items of each rarity exist.
 * Starter and boss items are never drawn here.
 */
export function sampleByRarityOdds<T extends { rarity: string }>(
  items: readonly T[],
  count: number,
  rng: RNG,
  luck: number,
  odds: RarityOdds,
  weightWithinRarity: (item: T) => number = () => 1
): T[] {
  const pool = items.filter((item) =>
    (LOOT_RARITIES as readonly string[]).includes(item.rarity)
  );
  const picks: T[] = [];
  while (pool.length > 0 && picks.length < count) {
    const drawn = weightedPick(
      LOOT_RARITIES,
      (rarity) => withLuck(rarity, odds[rarity], luck),
      rng
    );
    const candidates = [drawn, ...RARITY_FALLBACK[drawn]]
      .map((rarity) => pool.filter((item) => item.rarity === rarity))
      .find((group) => group.length > 0)!;
    const picked = weightedPick(candidates, weightWithinRarity, rng);
    picks.push(picked);
    pool.splice(pool.indexOf(picked), 1);
  }
  return picks;
}

export function sampleRelicsByRarity<T extends { rarity: string }>(
  relics: readonly T[],
  count: number,
  rng: RNG,
  luck: number,
  synergyWeight?: (relic: T) => number
): T[] {
  return sampleByRarityOdds(
    relics,
    count,
    rng,
    luck,
    RELIC_RARITY_ODDS,
    synergyWeight
  );
}
