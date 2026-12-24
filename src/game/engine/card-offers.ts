import type { CardDefinition } from "../schemas/cards";
import type { BiomeType, CardArchetypeTag } from "../schemas/enums";
import { sampleByRarityOdds, type RarityOdds } from "./loot";
import type { RNG } from "./rng";
import { getCardArchetypeTags } from "./card-archetypes";

export type CardOfferSource = "NORMAL_REWARD" | "ELITE_REWARD" | "MERCHANT";

export interface CardOfferContext {
  archetypeCounts?: Partial<Record<CardArchetypeTag, number>>;
  playerCurrentHp?: number;
  playerMaxHp?: number;
}

const NORMAL_REWARD_SIGNATURE_WEIGHT: Partial<Record<string, number>> = {
  written_prophecy: 1.5,
  saga_keeper: 2.5,
  book_of_the_dead: 3,
  fates_decree: 3,
};

const MERCHANT_SIGNATURE_WEIGHT: Partial<Record<string, number>> = {
  curator_pact: 1.75,
  written_prophecy: 2.25,
  saga_keeper: 4,
  book_of_the_dead: 5,
  fates_decree: 4,
};

/** Weight of a card among the cards of the same rarity. */
export function getCardOfferWeight(
  card: CardDefinition,
  source: CardOfferSource,
  currentBiome?: BiomeType,
  context?: CardOfferContext
): number {
  let multiplier = 1;

  if (source === "NORMAL_REWARD") {
    if (currentBiome && card.biome === currentBiome) {
      multiplier *= NORMAL_REWARD_SIGNATURE_WEIGHT[card.id] ?? 1;
    }
  }

  if (source === "MERCHANT") {
    multiplier *= MERCHANT_SIGNATURE_WEIGHT[card.id] ?? 1;
  }

  if (source !== "MERCHANT" && context) {
    const tags = getCardArchetypeTags(card);
    const strongestArchetypeCount = tags.reduce(
      (best, tag) => Math.max(best, context.archetypeCounts?.[tag] ?? 0),
      0
    );

    if (strongestArchetypeCount >= 2) {
      multiplier *= 1 + Math.min(0.25, strongestArchetypeCount * 0.05);
    }

    if (
      context.playerCurrentHp != null &&
      context.playerMaxHp != null &&
      context.playerMaxHp > 0
    ) {
      const currentHp = Math.max(0, Math.floor(context.playerCurrentHp));
      const maxHp = Math.max(1, Math.floor(context.playerMaxHp));
      if (currentHp / maxHp <= 0.45 && tags.includes("HEAL")) {
        multiplier *= 1.75;
      }
    }
  }

  return multiplier;
}

export const CARD_RARITY_ODDS: Record<CardOfferSource, RarityOdds> = {
  NORMAL_REWARD: { COMMON: 60, UNCOMMON: 37, RARE: 3 },
  ELITE_REWARD: { COMMON: 50, UNCOMMON: 40, RARE: 10 },
  MERCHANT: { COMMON: 54, UNCOMMON: 37, RARE: 9 },
};

export function weightedSampleCardsForOffers(
  cards: readonly CardDefinition[],
  count: number,
  rng: RNG,
  lootLuck: number,
  source: CardOfferSource,
  currentBiome?: BiomeType,
  context?: CardOfferContext
): CardDefinition[] {
  return sampleByRarityOdds(
    cards,
    count,
    rng,
    lootLuck,
    CARD_RARITY_ODDS[source],
    (card) => getCardOfferWeight(card, source, currentBiome, context)
  );
}
