import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { RunState } from "../schemas/run-state";
import type { BiomeResource, BiomeType } from "../schemas/enums";
import { GAME_CONSTANTS } from "../constants";
import type { RNG } from "./rng";
import { nanoid } from "nanoid";
import type { ComputedMetaBonuses } from "../schemas/meta";
import { getResourcesForCombat } from "./meta";
import { relicDefinitions, type RelicDefinitionData } from "../data/relics";
import { allyDefinitions } from "../data/allies";
import type { AllyDefinition } from "../schemas/entities";
import { matchesCardCharacter } from "./card-filters";
import { eliteCanDropRelic } from "./difficulty";
import { SHORT_FLOOR, type FloorFormat } from "./floor-format";
import {
  weightedSampleCardsForOffers,
  type CardOfferSource,
  type CardOfferContext,
} from "./card-offers";
import { pickRandomUsableItemDefinitionId } from "./items";
import { bendCardChoices } from "./pillar-offers";
import { getTotalLootLuck, sampleRelicsByRarity } from "./loot";
import { canRelicStillServe, type PercentHeals } from "./relics";
import { getRunConditionCardLootUnlockResourceKey } from "./run-conditions";
import {
  getCardArchetypeTags,
  getDeckArchetypeCounts,
} from "./card-archetypes";

const isRhythmAttack = (card: CardDefinition | undefined) =>
  card?.type === "ATTACK" &&
  card.effects.some((effect) => effect.type === "RHYTHM_REWARD");

/**
 * The Griot starts with Rhythm Skills only. Until a reward has shown the Attack
 * that alternates with them, the last card on offer is one of those.
 */
function showRhythmAttack(
  choices: CardDefinition[],
  pool: CardDefinition[],
  offeredCardIds: readonly string[],
  deck: CardInstance[],
  rng: RNG
): CardDefinition[] {
  const attacks = pool.filter(isRhythmAttack);
  const known = new Set([
    ...choices.map((card) => card.id),
    ...offeredCardIds,
    ...deck.map((card) => card.definitionId),
  ]);
  if (
    choices.length === 0 ||
    attacks.length === 0 ||
    attacks.some((card) => known.has(card.id))
  )
    return choices;
  return [...choices.slice(0, -1), rng.pick(attacks)];
}

export interface CombatRewards {
  gold: number;
  cardChoices: CardDefinition[];
  biomeResources: Partial<Record<BiomeResource, number>>;
  relicChoices: RelicDefinitionData[];
  allyChoices: AllyDefinition[];
  bossMaxHpBonus: number | null;
  usableItemDropDefinitionId: string | null;
}

/** A boss gives a rare card, then one of these: a relic or maximum HP. */
export function hasBossBonus(
  rewards: Pick<
    CombatRewards,
    "relicChoices" | "allyChoices" | "bossMaxHpBonus"
  >
): boolean {
  return (
    rewards.relicChoices.length > 0 ||
    rewards.allyChoices.length > 0 ||
    Boolean(rewards.bossMaxHpBonus)
  );
}

export function markCardAcquiredForRunConditionUnlock(
  runState: RunState,
  definitionId: string
): RunState {
  const resourceKey = getRunConditionCardLootUnlockResourceKey(definitionId);
  return {
    ...runState,
    earnedResources: {
      ...runState.earnedResources,
      [resourceKey]: (runState.earnedResources?.[resourceKey] ?? 0) + 1,
    },
  };
}

function filterRewardCards(
  allCards: CardDefinition[],
  unlockedCardIds?: string[],
  characterId?: string
): CardDefinition[] {
  return allCards.filter(
    (card) =>
      !card.isStarterCard &&
      card.isCollectible !== false &&
      matchesCardCharacter(card, characterId) &&
      (unlockedCardIds ? unlockedCardIds.includes(card.id) : true)
  );
}

/** A choice never holds two cards that 3 Energy cannot pay. */
const COSTLY_CARD = 4;
const isCostly = (card: CardDefinition) => card.energyCost >= COSTLY_CARD;

/** Adds the sampled cards to the choice, and swaps a second costly one. */
function addToChoice(
  picks: CardDefinition[],
  sampled: CardDefinition[],
  pool: CardDefinition[],
  sampleOne: (cards: CardDefinition[]) => CardDefinition[]
): void {
  for (const card of sampled) {
    const isFree = (other: CardDefinition) =>
      !picks.some((pick) => pick.id === other.id);
    const [pick] =
      isCostly(card) && picks.some(isCostly)
        ? sampleOne(pool.filter((other) => !isCostly(other) && isFree(other)))
        : [card];
    if (pick && isFree(pick)) picks.push(pick);
  }
}

function drawMixedCardChoices(
  cards: CardDefinition[],
  biome: BiomeType,
  count: number,
  rng: RNG,
  lootLuck: number,
  source: CardOfferSource,
  offerContext?: CardOfferContext
): CardDefinition[] {
  if (count <= 0 || cards.length === 0) return [];

  const sameBiomePool = cards.filter((card) => card.biome === biome);
  const offBiomePool = cards.filter((card) => card.biome !== biome);
  const picks: CardDefinition[] = [];
  const pickedIds = new Set<string>();

  const addPicks = (pool: CardDefinition[], amount: number) => {
    if (amount <= 0 || pool.length === 0) return;
    const sample = (from: CardDefinition[], size: number) =>
      weightedSampleCardsForOffers(
        from,
        size,
        rng,
        lootLuck,
        source,
        biome,
        offerContext
      );
    addToChoice(picks, sample(pool, amount), pool, (from) => sample(from, 1));
    for (const { id } of picks) pickedIds.add(id);
  };

  // The only card of its realm in the pool gets no reserved slot: it would come
  // back in every reward of that realm.
  if (sameBiomePool.length > 1) {
    addPicks(sameBiomePool, 1);
    addPicks(offBiomePool, count - picks.length);
  }
  addPicks(
    cards.filter((card) => !pickedIds.has(card.id)),
    count - picks.length
  );

  return picks;
}

/**
 * The contrasting slot picks among at least this many cards. Keeping only the
 * best score made one card come back in most rewards of a small collection.
 */
const CONTRAST_MIN_CANDIDATES = 5;

function drawBiomeFocusedCardChoices(
  cards: CardDefinition[],
  biome: BiomeType,
  count: number,
  rng: RNG,
  lootLuck: number,
  deck: CardInstance[],
  offerContext?: CardOfferContext
): CardDefinition[] {
  if (count <= 0 || cards.length === 0) return [];

  const sameBiomePool = cards.filter((card) => card.biome === biome);
  const offBiomePool = cards.filter((card) => card.biome !== biome);
  const picks: CardDefinition[] = [];
  const pickedIds = new Set<string>();

  const addPicks = (pool: CardDefinition[], amount: number) => {
    if (amount <= 0 || pool.length === 0) return;
    const sample = (from: CardDefinition[], size: number) =>
      weightedSampleCardsForOffers(
        from,
        size,
        rng,
        lootLuck,
        "NORMAL_REWARD",
        biome,
        offerContext
      );
    addToChoice(picks, sample(pool, amount), pool, (from) => sample(from, 1));
    for (const { id } of picks) pickedIds.add(id);
  };

  addPicks(sameBiomePool, Math.min(1, count));
  if (picks.length === 1 && count >= 2) {
    const anchor = picks[0]!;
    const candidates = offBiomePool.filter((card) => !pickedIds.has(card.id));
    const fallbackCandidates = cards.filter((card) => !pickedIds.has(card.id));
    // Reserve the contrasting slot for a different plan once a pair is
    // established. The biome and weighted slots still allow more copies.
    const pool = candidates.length > 0 ? candidates : fallbackCandidates;
    const copies = new Map<string, number>();
    for (const { definitionId } of deck) {
      copies.set(definitionId, (copies.get(definitionId) ?? 0) + 1);
    }
    const alternatives = pool.filter((card) => (copies.get(card.id) ?? 0) < 2);
    const contrastPool = alternatives.length > 0 ? alternatives : pool;
    if (contrastPool.length > 0) {
      const scores = contrastPool
        .map((card) => getCardOfferContrastScore(anchor, card))
        .sort((a, b) => b - a);
      const threshold =
        scores[Math.min(CONTRAST_MIN_CANDIDATES, scores.length) - 1]!;
      addPicks(
        contrastPool.filter(
          (card) => getCardOfferContrastScore(anchor, card) >= threshold
        ),
        1
      );
    }
  }
  addPicks(
    offBiomePool.filter((card) => !pickedIds.has(card.id)),
    count - picks.length
  );
  addPicks(
    cards.filter((card) => !pickedIds.has(card.id)),
    count - picks.length
  );

  return picks;
}

/** Higher means the cards ask the player to make more different plans. */
export function getCardOfferContrastScore(
  first: CardDefinition,
  second: CardDefinition
): number {
  const firstTags = new Set(getCardArchetypeTags(first));
  const secondTags = getCardArchetypeTags(second);
  const sharedTagCount = secondTags.filter((tag) => firstTags.has(tag)).length;
  const hasMeaningfulTags = firstTags.size > 0 || secondTags.length > 0;

  let score = 0;
  if (hasMeaningfulTags && sharedTagCount === 0) score += 4;
  score -= sharedTagCount * 2;
  if (first.type !== second.type) score += 2;
  if (first.targeting !== second.targeting) score += 1;
  if (first.energyCost !== second.energyCost) score += 1;
  if (first.biome !== second.biome) score += 1;
  return score;
}

const GOLDEN_CANOPIC_RELIC_ID = "egypt_golden_canopic";
const GOLDEN_CANOPIC_STEP = 5;

/**
 * Resources still counting towards the next Golden Canopic bonus, after a fight
 * that paid `paid` (bonus included). A fight pays 1 to 5 resources: a rounded
 * +20% would almost always give nothing, so the relic counts across fights.
 */
export function getNextCanopicProgress(
  relicIds: string[],
  progress: number,
  paid: number
): number {
  if (!relicIds.includes(GOLDEN_CANOPIC_RELIC_ID)) return progress;
  // Every step of 5 pays 6, so the remainder is read back from what was paid.
  return (progress + paid) % (GOLDEN_CANOPIC_STEP + 1);
}

interface CombatGoldContext {
  floor: number;
  room: number;
  isBoss: boolean;
  isElite: boolean;
  enemyCount: number;
  relicIds: string[];
  rewardMultiplier?: number;
}

function getCombatGold(
  {
    floor,
    room,
    isBoss,
    isElite,
    enemyCount,
    relicIds,
    rewardMultiplier = 1,
  }: CombatGoldContext,
  variance: number
): number {
  const base =
    GAME_CONSTANTS.GOLD_REWARD_BASE +
    variance +
    (floor - 1) * 5 +
    room +
    (enemyCount - 1) * GAME_CONSTANTS.GOLD_PER_EXTRA_ENEMY +
    (isElite ? GAME_CONSTANTS.ELITE_GOLD_BONUS : 0);
  return Math.max(
    0,
    Math.round(
      base *
        (isBoss ? GAME_CONSTANTS.BOSS_GOLD_MULTIPLIER : 1) *
        (relicIds.includes("gilded_ledger") ? 1.5 : 1) *
        Math.max(1, rewardMultiplier)
    )
  );
}

/** Least and most gold a fight can pay, for the map to announce. */
export function getCombatGoldRange(context: CombatGoldContext): {
  min: number;
  max: number;
} {
  return {
    min: getCombatGold(context, 0),
    max: getCombatGold(context, GAME_CONSTANTS.GOLD_REWARD_VARIANCE),
  };
}

/** Biome resources of one fight, shown on the map and paid after the victory. */
export function getCombatBiomeResources(
  biome: BiomeType,
  isElite: boolean,
  isBoss: boolean,
  difficultyLevel: number,
  relicIds: string[] = [],
  combatRewardMultiplier = 1,
  canopicProgress = 0,
  floorFormat: FloorFormat = SHORT_FLOOR,
  isLastGuardian = false
): Partial<Record<BiomeResource, number>> {
  const multiplier = Math.max(1, combatRewardMultiplier);
  const hasCanopic = relicIds.includes(GOLDEN_CANOPIC_RELIC_ID);
  const bossAmounts = isLastGuardian
    ? getResourcesForCombat(
        biome,
        false,
        true,
        difficultyLevel,
        floorFormat.resourcesPerBoss
      )
    : {};
  return Object.fromEntries(
    Object.entries(
      getResourcesForCombat(
        biome,
        isElite,
        isBoss,
        difficultyLevel,
        floorFormat.resourcesPerBoss
      )
    ).map(([resource, amount]) => {
      const extra = bossAmounts[resource as BiomeResource] ?? 0;
      const base = Math.round((amount + extra) * multiplier);
      const bonus = hasCanopic
        ? Math.floor((canopicProgress + base) / GOLDEN_CANOPIC_STEP)
        : 0;
      return [resource, base + bonus];
    })
  );
}

const BOSS_CARD_CHOICES = 2;
const REWARDS_WITHOUT_REPEAT = 2;

/** Cards shown by the last two card rewards, the current room left aside. */
export function getRecentRewardCardIds(
  offers: RunState["analytics"]["rewardOffers"],
  floor: number,
  room: number
): string[] {
  const rooms: string[] = [];
  const cardIds = new Set<string>();
  for (const offer of [...(offers ?? [])].reverse()) {
    if (offer.cards.length === 0) continue;
    if (offer.floor === floor && offer.room === room) continue;
    const key = `${offer.floor}:${offer.room}`;
    if (!rooms.includes(key)) {
      if (rooms.length === REWARDS_WITHOUT_REPEAT) break;
      rooms.push(key);
    }
    for (const id of offer.cards) cardIds.add(id);
  }
  return [...cardIds];
}

/** Cards shown by every card reward of the run, the current room left aside. */
export function getOfferedCardIds(
  offers: RunState["analytics"]["rewardOffers"],
  floor: number,
  room: number
): string[] {
  return [
    ...new Set(
      (offers ?? [])
        .filter((offer) => offer.floor !== floor || offer.room !== room)
        .flatMap((offer) => offer.cards)
    ),
  ];
}

/** Leaves recent cards out, unless too few would remain to fill the reward. */
function withoutRecentCards(
  cards: CardDefinition[],
  recentCardIds: readonly string[],
  needed: number
): CardDefinition[] {
  const fresh = cards.filter((card) => !recentCardIds.includes(card.id));
  return fresh.length >= needed ? fresh : cards;
}

/** Every normal victory offers a draft; the player may skip it. */
export function shouldOfferNormalCardReward(
  _floor: number,
  _room: number,
  _deckSize: number
): boolean {
  // The player chooses whether to grow the deck by accepting or skipping a draft.
  return true;
}

/**
 * Generate rewards after winning a combat.
 * - Normal: gold + a biome card, a contrasting option and weighted picks
 * - Elite:  gold + 1 rare card + 1 relic (player picks one)
 *           fallback: without a relic, grant a 2nd rare card choice
 * - Boss:   gold + 2 rare card choices + 3 relic choices (player picks one of each)
 *           fallback: uncommon cards when the collection holds fewer than 2 rares
 */
export function generateCombatRewards(
  floor: number,
  room: number,
  isBoss: boolean,
  isElite: boolean,
  enemyCount: number,
  allCards: CardDefinition[],
  rng: RNG,
  biome: BiomeType = "LIBRARY",
  currentRelicIds: string[] = [],
  unlockedCardIds?: string[],
  currentAllyIds: string[] = [],
  allySlotCount: number = 0,
  _unlockedDifficultyLevelSnapshot = 0,
  defeatedBossId?: string,
  extraCardRewardChoices = 0,
  metaLootLuckBonus = 0,
  selectedDifficultyLevel = 0,
  unlockedRelicIds?: string[],
  combatRewardMultiplier = 1,
  disableBiomeResourceRewards = false,
  characterId?: string,
  currentDeck: CardInstance[] = [],
  playerCurrentHp?: number,
  playerMaxHp?: number,
  canopicProgress = 0,
  recentCardIds: readonly string[] = [],
  {
    holdsRelic,
    floorFormat = SHORT_FLOOR,
    usableItems,
    offeredCardIds = [],
    metaBonuses,
    isLastGuardian = false,
  }: {
    /** Known in advance for an antechamber guardian, drawn for other elites. */
    holdsRelic?: boolean;
    floorFormat?: FloorFormat;
    usableItems?: readonly unknown[];
    /** Every card this run has offered: a rare is shown once while others wait. */
    offeredCardIds?: readonly string[];
    metaBonuses?: PercentHeals &
      Partial<Pick<ComputedMetaBonuses, "eliteRelicChoices">>;
    /** The guardian of the last floor also pays what a boss pays. */
    isLastGuardian?: boolean;
  } = {}
): CombatRewards {
  const lootLuck = getTotalLootLuck(currentRelicIds, metaLootLuckBonus);
  const hasOmensCompass = currentRelicIds.includes("omens_compass");
  const hasOracleDrachma = currentRelicIds.includes("greek_oracle_drachma");
  const hasVoidCompass = currentRelicIds.includes("love_void_compass");
  const hasGriotArchive = currentRelicIds.includes("african_griot_archive");
  const gold = getCombatGold(
    {
      floor,
      room,
      isBoss,
      isElite,
      enemyCount,
      relicIds: currentRelicIds,
      rewardMultiplier: combatRewardMultiplier,
    },
    rng.nextInt(0, GAME_CONSTANTS.GOLD_REWARD_VARIANCE)
  );

  // Card reward: keep one choice anchored in the current biome when possible,
  // then fill the rest from unlocked off-biome / neutral cards for variety.
  const unlockedRewardCards = filterRewardCards(
    allCards,
    unlockedCardIds,
    characterId
  );
  const allCardDefs = new Map(allCards.map((card) => [card.id, card]));
  const archetypeCounts = getDeckArchetypeCounts(currentDeck, allCardDefs);
  const offerContext: CardOfferContext | undefined =
    currentDeck.length > 0 || playerCurrentHp != null || playerMaxHp != null
      ? {
          archetypeCounts,
          playerCurrentHp,
          playerMaxHp,
        }
      : undefined;

  const topArchetypes = Object.entries(archetypeCounts)
    .filter(([, count]) => count >= 3)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([tag]) => tag);
  const synergyMult = Math.min(
    GAME_CONSTANTS.RELIC_SYNERGY_BASE +
      lootLuck * GAME_CONSTANTS.RELIC_SYNERGY_LUCK_BONUS,
    GAME_CONSTANTS.RELIC_SYNERGY_MAX
  );
  const relicSynergyWeight =
    topArchetypes.length > 0
      ? (relic: RelicDefinitionData): number =>
          relic.archetypeTags?.some((t) => topArchetypes.includes(t))
            ? synergyMult
            : 1
      : undefined;

  const extraChoices =
    Math.max(0, Math.floor(extraCardRewardChoices)) +
    (hasOracleDrachma ? 1 : 0) +
    (hasVoidCompass ? 1 : 0) +
    (isElite && hasGriotArchive ? 1 : 0);
  const rareCards = unlockedRewardCards.filter(
    (card) => card.rarity === "RARE"
  );
  const freshRares = rareCards.filter(
    (card) => !offeredCardIds.includes(card.id)
  );
  const rewardEligibleCards = withoutRecentCards(
    freshRares.length > 0
      ? unlockedRewardCards.filter(
          (card) => card.rarity !== "RARE" || freshRares.includes(card)
        )
      : unlockedRewardCards,
    recentCardIds,
    GAME_CONSTANTS.CARD_REWARD_CHOICES + extraChoices
  );
  /** Rares never shown in this run, then those of older rewards, then the rest. */
  const drawRareCards = (
    count: number,
    source: CardOfferSource,
    excluded: readonly CardDefinition[] = []
  ): CardDefinition[] => {
    const older = rareCards.filter((card) => !recentCardIds.includes(card.id));
    const picks: CardDefinition[] = [];
    for (const group of [freshRares, older, rareCards]) {
      picks.push(
        ...drawMixedCardChoices(
          group.filter(
            (card) => !picks.includes(card) && !excluded.includes(card)
          ),
          biome,
          count - picks.length,
          rng,
          lootLuck,
          source,
          offerContext
        )
      );
    }
    return picks;
  };
  let cardChoices: CardDefinition[];
  if (isBoss) {
    cardChoices = drawRareCards(BOSS_CARD_CHOICES, "NORMAL_REWARD");
    if (cardChoices.length < BOSS_CARD_CHOICES) {
      const others = rewardEligibleCards.filter(
        (card) => card.rarity !== "RARE"
      );
      const uncommon = others.filter((card) => card.rarity === "UNCOMMON");
      cardChoices = [
        ...cardChoices,
        ...drawMixedCardChoices(
          uncommon.length > 0 ? uncommon : others,
          biome,
          BOSS_CARD_CHOICES - cardChoices.length,
          rng,
          lootLuck,
          "NORMAL_REWARD",
          offerContext
        ),
      ];
    }
  } else if (isElite) {
    cardChoices = drawMixedCardChoices(
      rewardEligibleCards,
      biome,
      Math.max(1, 1 + extraChoices),
      rng,
      lootLuck,
      "ELITE_REWARD",
      offerContext
    );
  } else {
    cardChoices = shouldOfferNormalCardReward(floor, room, currentDeck.length)
      ? drawBiomeFocusedCardChoices(
          rewardEligibleCards,
          biome,
          GAME_CONSTANTS.CARD_REWARD_CHOICES + extraChoices,
          rng,
          lootLuck,
          currentDeck,
          offerContext
        )
      : [];
    if (characterId === "griot")
      cardChoices = showRhythmAttack(
        cardChoices,
        unlockedRewardCards,
        offeredCardIds,
        currentDeck,
        rng
      );
  }
  // An elite shows a card or two, and its relic is what the player came for.
  if (!isElite || isBoss) {
    cardChoices = bendCardChoices(cardChoices, {
      floor,
      room,
      rooms: floorFormat.rooms,
      isBoss,
      characterId,
      deck: currentDeck,
      cardDefs: allCardDefs,
      offeredCardIds,
      unlockedCards: unlockedRewardCards,
      freshCards: rewardEligibleCards,
      rng,
      sample: (cards) =>
        weightedSampleCardsForOffers(
          cards,
          1,
          rng,
          lootLuck,
          "NORMAL_REWARD",
          biome,
          offerContext
        )[0],
      isKept: characterId === "griot" ? isRhythmAttack : undefined,
      isCostly,
    });
  }

  // Combat resources come from the encounter biome.
  const scaledBiomeResources = disableBiomeResourceRewards
    ? {}
    : getCombatBiomeResources(
        biome,
        isElite,
        isBoss,
        selectedDifficultyLevel,
        currentRelicIds,
        combatRewardMultiplier,
        canopicProgress,
        floorFormat,
        isLastGuardian
      );

  // Relic choices
  const availableRelics = relicDefinitions.filter(
    (r) =>
      !currentRelicIds.includes(r.id) &&
      (!unlockedRelicIds || unlockedRelicIds.includes(r.id)) &&
      canRelicStillServe(r.id, {
        floor,
        isBossReward: isBoss,
        // Infinite mode is the one that gives no resources.
        isInfiniteMode: disableBiomeResourceRewards,
        usableItems,
        relicIds: currentRelicIds,
        metaBonuses,
        deck: currentDeck,
        allyIds: currentAllyIds,
        characterId,
      })
  );
  let relicChoices: RelicDefinitionData[] = [];

  if (isBoss) {
    const nonBossRelics = availableRelics.filter((r) => r.rarity !== "BOSS");
    const bossRelics = availableRelics.filter((r) => r.rarity === "BOSS");
    const pool = nonBossRelics.filter(
      (r) => r.rarity === "UNCOMMON" || r.rarity === "RARE"
    );
    const nonBossChoices = sampleRelicsByRarity(
      pool.length >= 3 ? pool : nonBossRelics,
      3,
      rng,
      lootLuck,
      relicSynergyWeight
    );

    // One relic of the boss itself is always offered, drawn when it has two.
    const ownRelics = availableRelics.filter(
      (r) => defeatedBossId && r.sourceBossId === defeatedBossId
    );
    const bossRelic =
      ownRelics.length > 1 ? rng.pick(ownRelics) : ownRelics.at(0);

    const bonusBossRelic =
      hasOmensCompass && bossRelics.length > 0
        ? (() => {
            const candidatePool = bossRelics.filter(
              (r) => r.id !== bossRelic?.id
            );
            return rng.pick(
              candidatePool.length > 0 ? candidatePool : bossRelics
            );
          })()
        : undefined;

    if (bossRelic) {
      const rest = nonBossChoices.filter((r) => r.id !== bossRelic.id);
      if (bonusBossRelic) {
        relicChoices = [bossRelic, bonusBossRelic, ...rest].slice(0, 3);
      } else {
        relicChoices = [bossRelic, ...rest].slice(0, 3);
      }
    } else if (bonusBossRelic) {
      relicChoices = [bonusBossRelic, ...nonBossChoices].slice(0, 3);
    } else {
      relicChoices = nonBossChoices.slice(0, 3);
    }
  } else if (isElite) {
    const drawnRelic = eliteCanDropRelic(selectedDifficultyLevel, rng.next());
    if (holdsRelic ?? drawnRelic) {
      const relics = availableRelics.filter((r) => r.rarity !== "BOSS");
      const betterRelics = relics.filter((r) => r.rarity !== "COMMON");
      // The tough guardian of the antechamber is worth more than an elite.
      const pool =
        holdsRelic && betterRelics.length > 0 ? betterRelics : relics;
      relicChoices = sampleRelicsByRarity(
        pool.length > 0 ? pool : availableRelics,
        1 + (metaBonuses?.eliteRelicChoices ?? 0),
        rng,
        lootLuck,
        relicSynergyWeight
      );
    } else {
      relicChoices = [];
    }
    if (relicChoices.length === 0) {
      const shown = cardChoices;
      const extraRare =
        drawRareCards(1, "ELITE_REWARD", shown)[0] ??
        drawMixedCardChoices(
          rewardEligibleCards.filter((card) => !shown.includes(card)),
          biome,
          1,
          rng,
          lootLuck,
          "ELITE_REWARD",
          offerContext
        )[0];
      if (extraRare) {
        cardChoices = [...cardChoices, extraRare];
      }
    }
  }

  let allyChoices: AllyDefinition[] = [];
  const hasAllySlot = allySlotCount > currentAllyIds.length;
  if (isElite && hasAllySlot) {
    const availableAllies = allyDefinitions.filter(
      (a) => !currentAllyIds.includes(a.id)
    );
    allyChoices = rng.shuffle(availableAllies).slice(0, 2);
  }

  // Boss only: 50% chance to offer +15 max HP as an alternative to a relic
  const bossMaxHpBonus = isBoss && rng.next() < 0.5 ? 15 : null;
  const usableItemDropChanceBase = isBoss ? 0.2 : isElite ? 0.15 : 0.08;
  const usableItemDropChance = Math.min(
    0.6,
    usableItemDropChanceBase * (1 + lootLuck * 0.08)
  );
  const usableItemDropDefinitionId =
    rng.next() < usableItemDropChance
      ? pickRandomUsableItemDefinitionId(rng)
      : null;

  return {
    gold,
    cardChoices,
    biomeResources: scaledBiomeResources,
    relicChoices,
    allyChoices,
    bossMaxHpBonus,
    usableItemDropDefinitionId,
  };
}

/**
 * Add a card to the run's master deck.
 */
export function addCardToRunDeck(
  runState: RunState,
  definitionId: string
): RunState {
  const newCard: CardInstance = {
    instanceId: nanoid(),
    definitionId,
    upgraded: false,
  };

  const hpPenalty = runState.relicIds.includes("love_void_compass") ? 2 : 0;
  const nextState = {
    ...runState,
    deck: [...runState.deck, newCard],
    playerCurrentHp: Math.max(1, runState.playerCurrentHp - hpPenalty),
  };
  return markCardAcquiredForRunConditionUnlock(nextState, definitionId);
}
