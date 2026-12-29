import type { RunState } from "../schemas/run-state";
import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { AllyDefinition } from "../schemas/entities";
import type { BiomeResource } from "../schemas/enums";
import type {
  UsableItemDefinition,
  UsableItemInstance,
} from "../schemas/items";
import type { RNG } from "./rng";
import { nanoid } from "nanoid";
import { relicDefinitions } from "../data/relics";
import { allyDefinitions } from "../data/allies";
import { usableItemDefinitions, createUsableItemInstance } from "./items";
import { GAME_CONSTANTS } from "../constants";
import { matchesCardCharacter } from "./card-filters";
import { weightedSampleCardsForOffers } from "./card-offers";
import { getTotalLootLuck, sampleRelicsByRarity } from "./loot";
import {
  addRelicToRunState,
  canRelicStillServe,
  type PercentHeals,
} from "./relics";
import { markCardAcquiredForRunConditionUnlock } from "./rewards";
import { getFloorFormat } from "./floor-format";

const BIOME_RESOURCE_KEYS: BiomeResource[] = [
  "PAGES",
  "RUNES",
  "LAURIERS",
  "GLYPHES",
  "FRAGMENTS",
  "OBSIDIENNE",
  "AMBRE",
  "SCEAUX",
  "MASQUES",
];

const SHOP_PRICE_MULTIPLIER = 1.15;
const AUTO_RESTOCK_RELIC_ID = "haggler_satchel";
const EXTRA_PURGE_RELIC_ID = "surgeons_quill";
const PURGE_DISCOUNT_RELIC_ID = "library_catalog_discount";
const FREE_REROLL_RELIC_ID = "african_legba_key";
const FORBIDDEN_CONTRACT_RELIC_ID = "love_forbidden_contract";
const SHOP_REROLL_GROWTH = 1.6;
const SHOP_RELIC_OFFERS = 2;
/** Pays 300 gold on pickup: sold for gold, it would be free money. */
const GOLD_PAYING_RELIC_ID = "aztec_codex_market";
type StartMerchantCostProfile = {
  minFlat: number;
  maxFlat: number;
  minShare: number;
  maxShare: number;
};

const START_MERCHANT_COST_PROFILES = {
  CARD: { minFlat: 2, maxFlat: 5, minShare: 0.35, maxShare: 0.5 },
  RELIC: { minFlat: 4, maxFlat: 12, minShare: 0.65, maxShare: 0.8 },
  USABLE_ITEM: { minFlat: 2, maxFlat: 5, minShare: 0.4, maxShare: 0.55 },
  ALLY: { minFlat: 4, maxFlat: 10, minShare: 0.55, maxShare: 0.75 },
  BONUS_GOLD: { minFlat: 2, maxFlat: 5, minShare: 0.35, maxShare: 0.5 },
  BONUS_MAX_HP: { minFlat: 2, maxFlat: 5, minShare: 0.35, maxShare: 0.5 },
} as const;

function scaleShopPrice(price: number): number {
  return Math.max(1, Math.round(price * SHOP_PRICE_MULTIPLIER));
}

function getDifficultyShopPriceMultiplier(difficultyLevel: number): number {
  if (difficultyLevel >= 5) return 1.3;
  if (difficultyLevel >= 4) return 1.25;
  return 1;
}

function applyDifficultyShopPrice(
  price: number,
  difficultyLevel: number
): number {
  return Math.max(
    1,
    Math.round(price * getDifficultyShopPriceMultiplier(difficultyLevel))
  );
}

export function getMerchantAutoRestockCharges(relicIds: string[]): number {
  return relicIds.includes(AUTO_RESTOCK_RELIC_ID) ? 1 : 0;
}

export function getMerchantPurgeUsesPerVisit(relicIds: string[]): number {
  return relicIds.includes(EXTRA_PURGE_RELIC_ID) ? 3 : 2;
}

function getMerchantPurgeCostMultiplier(relicIds: string[]): number {
  return relicIds.includes(PURGE_DISCOUNT_RELIC_ID) ? 0.5 : 1;
}

function getMerchantPriceMultiplier(relicIds: string[]): number {
  return relicIds.includes(FORBIDDEN_CONTRACT_RELIC_ID) ? 1.1 : 1;
}

function getMerchantExtraRelicOfferCount(relicIds: string[]): number {
  return relicIds.includes(FORBIDDEN_CONTRACT_RELIC_ID) ? 1 : 0;
}

export function getShopRerollPrice(
  floor: number,
  rerollCount: number,
  difficultyLevel = 0,
  relicIds: string[] = []
): number {
  const safeCount = Math.max(0, Math.floor(rerollCount));
  if (safeCount === 0 && relicIds.includes(FREE_REROLL_RELIC_ID)) return 0;
  const base = applyDifficultyShopPrice(
    scaleShopPrice(18 + floor * 5),
    difficultyLevel
  );
  return Math.max(
    1,
    Math.round(base * Math.pow(SHOP_REROLL_GROWTH, safeCount))
  );
}

export function buyShopReroll(runState: RunState): RunState | null {
  const rerollCount = Math.max(0, runState.merchantRerollCount ?? 0);
  const price = getShopRerollPrice(
    runState.floor,
    rerollCount,
    runState.selectedDifficultyLevel ?? 0,
    runState.relicIds
  );
  if (runState.gold < price) return null;
  return {
    ...runState,
    gold: runState.gold - price,
    merchantRerollCount: rerollCount + 1,
  };
}

function sanitizeResourcePool(
  rawPool: Record<string, number>
): Record<BiomeResource, number> {
  const allowed = new Set(BIOME_RESOURCE_KEYS);
  const clean = {} as Record<BiomeResource, number>;
  for (const [key, value] of Object.entries(rawPool)) {
    if (!allowed.has(key as BiomeResource)) continue;
    if (!Number.isFinite(value) || value <= 0) continue;
    clean[key as BiomeResource] = Math.max(0, Math.floor(value));
  }
  return clean;
}

function getStartMerchantResourceTotal(
  resourcePool: Record<string, number>
): number {
  return Object.values(resourcePool).reduce(
    (sum, amount) => sum + Math.max(0, Math.floor(amount)),
    0
  );
}

function resolveStartMerchantCostRange(
  resourcePool: Record<string, number>,
  profile: StartMerchantCostProfile
): { min: number; max: number } | null {
  const totalAvailable = getStartMerchantResourceTotal(resourcePool);
  if (totalAvailable < profile.minFlat) return null;

  const minCost = Math.min(
    Math.min(
      profile.maxFlat,
      Math.max(profile.minFlat, Math.ceil(totalAvailable * profile.minShare))
    )
  );
  const maxCost = Math.min(
    totalAvailable,
    Math.min(
      profile.maxFlat,
      Math.max(minCost, Math.ceil(totalAvailable * profile.maxShare))
    )
  );

  if (maxCost < minCost || totalAvailable < minCost) return null;

  return { min: minCost, max: maxCost };
}

function getShopRelicRarity(
  relicId: string
): "COMMON" | "UNCOMMON" | "RARE" | "BOSS" {
  return (
    relicDefinitions.find((relic) => relic.id === relicId)?.rarity ?? "COMMON"
  );
}

export interface ShopItem {
  id: string;
  type:
    | "card"
    | "relic"
    | "heal"
    | "max_hp"
    | "purge"
    | "blood_purge"
    | "usable_item"
    | "ally";
  cardDef?: CardDefinition;
  usableItemDef?: UsableItemDefinition;
  relicId?: string;
  relicName?: string;
  relicDescription?: string;
  healAmount?: number;
  hpCost?: number;
  maxHpAmount?: number;
  allyId?: string;
  allyName?: string;
  allyDescription?: string;
  price: number;
}

const PURGE_GOLD_STEP = 25;
const PURGE_HP_STEP = 6;

/** Every purge bought from a merchant makes the next ones dearer, all run long. */
function getBloodPurgeHpCost(floor: number, purgesBought: number): number {
  return (
    Math.min(30, 14 + Math.max(1, floor) * 4) + purgesBought * PURGE_HP_STEP
  );
}

function getGoldPurgePrice(
  floor: number,
  selectedDifficultyLevel: number,
  relicIds: string[],
  purgesBought: number
): number {
  const price =
    scaleShopPrice(68 + floor * 10) + purgesBought * PURGE_GOLD_STEP;
  return Math.max(
    1,
    Math.round(
      applyDifficultyShopPrice(
        Math.round(price * getMerchantPurgeCostMultiplier(relicIds)),
        selectedDifficultyLevel
      ) * getMerchantPriceMultiplier(relicIds)
    )
  );
}

/** Purges on the counter at today's price: the stock outlives a purchase. */
export function repricePurges(
  items: ShopItem[],
  run: {
    floor: number;
    selectedDifficultyLevel: number;
    relicIds: string[];
    purgesBought: number;
  }
): ShopItem[] {
  return items.map((item) => {
    if (item.type === "purge")
      return {
        ...item,
        price: getGoldPurgePrice(
          run.floor,
          run.selectedDifficultyLevel,
          run.relicIds,
          run.purgesBought
        ),
      };
    if (item.type === "blood_purge")
      return {
        ...item,
        hpCost: getBloodPurgeHpCost(run.floor, run.purgesBought),
      };
    return item;
  });
}

export type StartMerchantOfferType =
  | "CARD"
  | "RELIC"
  | "USABLE_ITEM"
  | "ALLY"
  | "BONUS_GOLD"
  | "BONUS_MAX_HP";

export interface StartMerchantOffer {
  id: string;
  type: StartMerchantOfferType;
  name: string;
  description: string;
  cost: Partial<Record<BiomeResource, number>>;
  cardId?: string;
  relicId?: string;
  usableItemId?: string;
  allyId?: string;
  goldAmount?: number;
  maxHpAmount?: number;
}

/**
 * Generate shop inventory for a merchant room.
 */
export function generateShopInventory(
  floor: number,
  allCards: CardDefinition[],
  ownedRelicIds: string[],
  rng: RNG,
  unlockedCardIds?: string[],
  _unlockedDifficultyLevelSnapshot = 0,
  selectedDifficultyLevel = 0,
  relicDiscount = 0,
  _usableItems?: UsableItemInstance[],
  usableItemCapacity: number = GAME_CONSTANTS.MAX_USABLE_ITEMS,
  unlockedRelicIds?: string[],
  currentAllyIds: string[] = [],
  allySlots = 0,
  characterId?: string,
  purgesBought = 0,
  metaBonuses?: PercentHeals,
  deck?: readonly CardInstance[]
): ShopItem[] {
  const items: ShopItem[] = [];
  const lootLuck = getTotalLootLuck(ownedRelicIds);
  const clampedRelicDiscount = Math.max(0, Math.min(95, relicDiscount));
  const merchantPriceMultiplier = getMerchantPriceMultiplier(ownedRelicIds);
  const extraRelicOffers = getMerchantExtraRelicOfferCount(ownedRelicIds);
  const applyRelicDiscount = (price: number) =>
    Math.max(0, Math.round(price * (1 - clampedRelicDiscount / 100)));
  const applyMerchantMultiplier = (price: number) =>
    Math.max(1, Math.round(price * merchantPriceMultiplier));

  // 3 random non-starter cards
  const lootable = weightedSampleCardsForOffers(
    allCards.filter(
      (c) =>
        !c.isStarterCard &&
        c.isCollectible !== false &&
        matchesCardCharacter(c, characterId) &&
        (unlockedCardIds ? unlockedCardIds.includes(c.id) : true)
    ),
    3,
    rng,
    lootLuck,
    "MERCHANT"
  );
  for (let i = 0; i < lootable.length; i++) {
    const card = lootable[i]!;
    const price = applyDifficultyShopPrice(
      getCardPrice(card.rarity, floor),
      selectedDifficultyLevel
    );
    items.push({
      id: nanoid(),
      type: "card",
      cardDef: card,
      price: applyMerchantMultiplier(price),
    });
  }

  // 2 relic offers (contract relic can add one extra choice)
  const availableRelics = ALL_SHOP_RELICS.filter(
    (r) =>
      !ownedRelicIds.includes(r.id) &&
      r.id !== GOLD_PAYING_RELIC_ID &&
      getShopRelicRarity(r.id) !== "BOSS" &&
      canRelicStillServe(r.id, {
        floor,
        metaBonuses,
        deck,
        relicIds: ownedRelicIds,
        allyIds: currentAllyIds,
        characterId,
      }) &&
      (!unlockedRelicIds || unlockedRelicIds.includes(r.id))
  );
  if (availableRelics.length > 0) {
    const relicChoices = sampleRelicsByRarity(
      availableRelics.map((relic) => ({
        ...relic,
        rarity: getShopRelicRarity(relic.id),
      })),
      SHOP_RELIC_OFFERS + extraRelicOffers,
      rng,
      lootLuck
    );
    for (const relic of relicChoices) {
      items.push({
        id: nanoid(),
        type: "relic",
        relicId: relic.id,
        relicName: relic.name,
        relicDescription: relic.description,
        price: applyMerchantMultiplier(
          applyDifficultyShopPrice(
            applyRelicDiscount(scaleShopPrice(relic.price)),
            selectedDifficultyLevel
          )
        ),
      });
    }
  }

  // 1 heal option
  items.push({
    id: nanoid(),
    type: "heal",
    healAmount: 25,
    price: applyMerchantMultiplier(
      applyDifficultyShopPrice(
        scaleShopPrice(34 + floor * 5),
        selectedDifficultyLevel
      )
    ),
  });

  // 1 max HP potion (always available)
  items.push({
    id: nanoid(),
    type: "max_hp",
    maxHpAmount: 10,
    price: applyMerchantMultiplier(
      applyDifficultyShopPrice(
        scaleShopPrice(78 + floor * 10),
        selectedDifficultyLevel
      )
    ),
  });

  const purgePrice = getGoldPurgePrice(
    floor,
    selectedDifficultyLevel,
    ownedRelicIds,
    purgesBought
  );
  const purgeOfferCount = getMerchantPurgeUsesPerVisit(ownedRelicIds);

  items.push({
    id: "purge-gold-1",
    type: "purge",
    price: purgePrice,
  });

  items.push({
    id: "purge-blood-1",
    type: "blood_purge",
    price: 0,
    hpCost: getBloodPurgeHpCost(floor, purgesBought),
  });

  for (let purgeIndex = 2; purgeIndex <= purgeOfferCount - 1; purgeIndex += 1) {
    items.push({
      id: `purge-gold-${purgeIndex}`,
      type: "purge",
      price: purgePrice,
    });
  }

  // Shown even when the bag is full: the counter then says why.
  if (usableItemCapacity > 0 && usableItemDefinitions.length > 0) {
    const itemDef = rng.pick(usableItemDefinitions);
    items.push({
      id: nanoid(),
      type: "usable_item",
      usableItemDef: itemDef,
      price: applyMerchantMultiplier(
        applyDifficultyShopPrice(
          scaleShopPrice(45 + floor * 6),
          selectedDifficultyLevel
        )
      ),
    });
  }

  // Ally offer — only if the player has an open ally slot
  const hasAllySlot = currentAllyIds.length < allySlots;
  if (hasAllySlot) {
    const availableAllies = allyDefinitions.filter(
      (a) => !currentAllyIds.includes(a.id)
    );
    if (availableAllies.length > 0) {
      const ally = rng.pick(availableAllies);
      items.push({
        id: nanoid(),
        type: "ally",
        allyId: ally.id,
        allyName: ally.name,
        allyDescription: `${ally.maxHp} HP - ${ally.speed} SPD`,
        price: applyMerchantMultiplier(
          applyDifficultyShopPrice(
            scaleShopPrice(120 + floor * 10),
            selectedDifficultyLevel
          )
        ),
      });
    }
  }

  return items;
}

function getCardPrice(rarity: string, floor: number): number {
  const base =
    {
      COMMON: 38,
      UNCOMMON: 58,
      RARE: 88,
    }[rarity] ?? 40;

  return scaleShopPrice(base + floor * 6);
}

/** True once this merchant has sold the only relic of the visit. */
export function isVisitRelicSold(
  runState: Pick<
    RunState,
    "map" | "floor" | "currentRoom" | "merchantRelicBoughtAt"
  >
): boolean {
  const { merchantRelicBoughtAt: sold, floor, currentRoom, map } = runState;
  return (
    getFloorFormat(map).oneRelicPerMerchantVisit &&
    sold?.floor === floor &&
    sold.room === currentRoom
  );
}

export function getShopUnavailableReason(
  state: {
    gold: number;
    playerCurrentHp: number;
    playerMaxHp?: number;
    deck: readonly unknown[];
    relicIds: readonly string[];
    allyIds: readonly string[];
    allySlots: number;
    usableItems: readonly unknown[];
    usableItemCapacity: number;
    visitRelicSold?: boolean;
  },
  item: ShopItem
):
  | "invalid"
  | "relicLimit"
  | "gold"
  | "hp"
  | "deck"
  | "inventory"
  | "allies"
  | "owned"
  | "fullHealth"
  | null {
  if (!Number.isFinite(item.price) || item.price < 0) return "invalid";
  // Said before the price: more gold would not help.
  if (item.type === "relic" && state.visitRelicSold) return "relicLimit";
  if (state.gold < item.price) return "gold";
  if (
    (item.type === "purge" || item.type === "blood_purge") &&
    state.deck.length <= 1
  )
    return "deck";
  if (
    item.type === "blood_purge" &&
    state.playerCurrentHp <= Math.max(0, item.hpCost ?? 0)
  )
    return "hp";
  if (
    item.type === "heal" &&
    state.playerCurrentHp >= (state.playerMaxHp ?? Infinity)
  )
    return "fullHealth";
  if (item.type === "card" && !item.cardDef) return "invalid";
  if (item.type === "relic") {
    if (!item.relicId) return "invalid";
    if (state.relicIds.includes(item.relicId)) return "owned";
  }
  if (item.type === "ally") {
    if (!item.allyId) return "invalid";
    if (state.allyIds.includes(item.allyId)) return "owned";
    if (
      state.allyIds.length >=
      Math.min(GAME_CONSTANTS.MAX_ALLIES, Math.max(0, state.allySlots))
    )
      return "allies";
  }
  if (item.type === "usable_item") {
    if (!item.usableItemDef) return "invalid";
    if (state.usableItems.length >= state.usableItemCapacity)
      return "inventory";
  }
  return null;
}

export function buyShopItem(
  runState: RunState,
  item: ShopItem
): RunState | null {
  if (
    getShopUnavailableReason(
      {
        ...runState,
        allySlots: runState.metaBonuses?.allySlots ?? 0,
        usableItems: runState.usableItems ?? [],
        usableItemCapacity:
          runState.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS,
        visitRelicSold: isVisitRelicSold(runState),
      },
      item
    )
  )
    return null;

  let state = {
    ...runState,
    gold: runState.gold - item.price,
  };

  switch (item.type) {
    case "card": {
      if (!item.cardDef) return null;
      state = markCardAcquiredForRunConditionUnlock(
        {
          ...state,
          deck: [
            ...state.deck,
            {
              instanceId: nanoid(),
              definitionId: item.cardDef.id,
              upgraded: false,
            },
          ],
        },
        item.cardDef.id
      );
      break;
    }
    case "relic": {
      if (!item.relicId) return null;
      state = {
        ...addRelicToRunState(state, item.relicId),
        merchantRelicBoughtAt: { floor: state.floor, room: state.currentRoom },
      };
      break;
    }
    case "heal": {
      const heal = item.healAmount ?? 25;
      state = {
        ...state,
        playerCurrentHp: Math.min(
          state.playerMaxHp,
          state.playerCurrentHp + heal
        ),
      };
      break;
    }
    case "max_hp": {
      const bonus = item.maxHpAmount ?? 10;
      state = {
        ...state,
        playerMaxHp: state.playerMaxHp + bonus,
        playerCurrentHp: state.playerCurrentHp + bonus,
      };
      break;
    }
    case "purge": {
      // Gold is deducted above. Card removal is handled by the UI
      // (opens CardPickerModal, then dispatches REMOVE_CARD_FROM_DECK).
      state = {
        ...state,
        merchantPurgesBought: (state.merchantPurgesBought ?? 0) + 1,
      };
      break;
    }
    case "blood_purge": {
      const hpCost = Math.max(0, Math.floor(item.hpCost ?? 0));
      if (state.playerCurrentHp <= hpCost) return null;
      state = {
        ...state,
        playerCurrentHp: state.playerCurrentHp - hpCost,
        merchantPurgesBought: (state.merchantPurgesBought ?? 0) + 1,
      };
      break;
    }
    case "ally": {
      if (!item.allyId) return null;
      if (state.allyIds.includes(item.allyId)) return null;
      state = {
        ...state,
        allyIds: [...state.allyIds, item.allyId],
        // No entry in allyCurrentHps → ally starts at full HP next combat
      };
      break;
    }
    case "usable_item": {
      if (!item.usableItemDef) return null;
      const capacity =
        state.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS;
      if ((state.usableItems?.length ?? 0) >= capacity) return null;
      state = {
        ...state,
        usableItemCapacity: capacity,
        usableItems: [
          ...(state.usableItems ?? []),
          createUsableItemInstance(item.usableItemDef.id),
        ],
      };
      break;
    }
  }

  return state;
}

export function getRemainingStartMerchantResources(
  runState: RunState
): Record<string, number> {
  const pool = sanitizeResourcePool(runState.startMerchantResourcePool ?? {});
  const spent = sanitizeResourcePool(
    runState.startMerchantSpentResources ?? {}
  );
  const remaining: Record<string, number> = {};
  for (const key of BIOME_RESOURCE_KEYS) {
    const available = pool[key] ?? 0;
    const spentAmount = spent[key] ?? 0;
    remaining[key] = Math.max(0, available - spentAmount);
  }
  return remaining;
}

type StartMerchantReservationState = Pick<
  RunState,
  | "startMerchantResourcePool"
  | "startMerchantSpentResources"
  | "startMerchantCompleted"
  | "floor"
  | "currentRoom"
  | "combat"
>;

/**
 * Account resources that the active run will still debit when it ends.
 *
 * Start-merchant purchases are only removed from the account at the end of the
 * run. Until then they must stay out of reach of the Library, otherwise the
 * same Pages could pay twice. While the merchant is still open, its whole pool
 * stays committed: the player can still spend any of it there.
 *
 * `accountResources` is the pool fallback used for saves older than the pool,
 * exactly as the run loader does.
 */
export function getStartMerchantReservedResources(
  runState: Partial<StartMerchantReservationState> | null | undefined,
  accountResources: Record<string, number> = {}
): Partial<Record<BiomeResource, number>> {
  if (!runState) return {};
  const spent = sanitizeResourcePool(
    runState.startMerchantSpentResources ?? {}
  );
  // Same inference as the loader for saves that predate the flag.
  const merchantOpen =
    runState.startMerchantCompleted === undefined
      ? runState.floor === 1 &&
        runState.currentRoom === 0 &&
        (runState.combat ?? null) === null
      : !runState.startMerchantCompleted;
  const pool = merchantOpen
    ? sanitizeResourcePool(
        runState.startMerchantResourcePool ?? accountResources
      )
    : ({} as Record<BiomeResource, number>);
  const reserved: Partial<Record<BiomeResource, number>> = {};
  for (const key of BIOME_RESOURCE_KEYS) {
    const amount = Math.max(spent[key] ?? 0, pool[key] ?? 0);
    if (amount > 0) reserved[key] = amount;
  }
  return reserved;
}

/** Account resources the Library may spend while a run is in progress. */
export function getSpendableResources(
  accountResources: Record<string, number>,
  reserved: Partial<Record<BiomeResource, number>>
): Record<string, number> {
  const spendable = { ...accountResources };
  for (const [key, amount] of Object.entries(reserved)) {
    if (!amount) continue;
    spendable[key] = Math.max(0, (spendable[key] ?? 0) - amount);
  }
  return spendable;
}

/**
 * Start-merchant state only moves forward: the pool is fixed when the run is
 * created, spending never goes down, and a closed merchant stays closed. The
 * Library reservation and the end-of-run debit both rely on it.
 *
 * A field missing from `previous` is a save older than the merchant: the run
 * loader fills it in, so its first saved value is accepted as is.
 */
export function getStartMerchantTransitionError(
  previous: Partial<StartMerchantReservationState>,
  next: Partial<StartMerchantReservationState>
): string | null {
  if (previous.startMerchantResourcePool !== undefined) {
    const before = sanitizeResourcePool(previous.startMerchantResourcePool);
    const after = sanitizeResourcePool(next.startMerchantResourcePool ?? {});
    if (
      BIOME_RESOURCE_KEYS.some(
        (key) => (before[key] ?? 0) !== (after[key] ?? 0)
      )
    ) {
      return "Start merchant pool cannot change";
    }
  }
  const spentAfter = next.startMerchantSpentResources ?? {};
  for (const [key, amount] of Object.entries(
    previous.startMerchantSpentResources ?? {}
  )) {
    if (!Number.isFinite(amount)) continue;
    if ((spentAfter[key] ?? 0) < amount) {
      return "Start merchant spending cannot decrease";
    }
  }
  if (
    previous.startMerchantCompleted === true &&
    next.startMerchantCompleted !== true
  ) {
    return "Start merchant cannot reopen";
  }
  return null;
}

function canPayStartMerchantOffer(
  runState: RunState,
  offer: StartMerchantOffer
): boolean {
  const remaining = getRemainingStartMerchantResources(runState);
  return Object.entries(offer.cost).every(
    ([resource, cost]) => (remaining[resource] ?? 0) >= (cost ?? 0)
  );
}

function markSpentResources(
  runState: RunState,
  cost: Partial<Record<BiomeResource, number>>
): Record<string, number> {
  const spent = { ...(runState.startMerchantSpentResources ?? {}) };
  for (const [resource, amount] of Object.entries(cost)) {
    if ((amount ?? 0) <= 0) continue;
    spent[resource] = (spent[resource] ?? 0) + (amount ?? 0);
  }
  return spent;
}

export function applyStartMerchantOffer(
  runState: RunState,
  offer: StartMerchantOffer
): RunState {
  if (runState.startMerchantCompleted) return runState;
  const purchased = new Set(runState.startMerchantPurchasedOfferIds ?? []);
  if (purchased.has(offer.id)) return runState;
  if (!canPayStartMerchantOffer(runState, offer)) return runState;

  let next = runState;
  const spent = markSpentResources(runState, offer.cost);

  switch (offer.type) {
    case "CARD": {
      if (!offer.cardId) return runState;
      next = markCardAcquiredForRunConditionUnlock(
        {
          ...next,
          deck: [
            ...next.deck,
            {
              instanceId: nanoid(),
              definitionId: offer.cardId,
              upgraded: false,
            },
          ],
        },
        offer.cardId
      );
      break;
    }
    case "RELIC": {
      if (!offer.relicId || next.relicIds.includes(offer.relicId))
        return runState;
      next = addRelicToRunState(next, offer.relicId);
      break;
    }
    case "USABLE_ITEM": {
      if (!offer.usableItemId) return runState;
      const capacity =
        next.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS;
      if ((next.usableItems?.length ?? 0) >= capacity) return runState;
      next = {
        ...next,
        usableItemCapacity: capacity,
        usableItems: [
          ...(next.usableItems ?? []),
          createUsableItemInstance(offer.usableItemId),
        ],
      };
      break;
    }
    case "ALLY": {
      if (!offer.allyId || next.allyIds.includes(offer.allyId)) return runState;
      const maxAllies = Math.min(
        GAME_CONSTANTS.MAX_ALLIES,
        Math.max(0, next.metaBonuses?.allySlots ?? 0)
      );
      if (next.allyIds.length >= maxAllies) return runState;
      next = {
        ...next,
        allyIds: [...next.allyIds, offer.allyId],
      };
      break;
    }
    case "BONUS_GOLD": {
      const amount = offer.goldAmount ?? 0;
      const gained = Math.max(0, amount);
      const nextGold = next.gold + gained;
      next = {
        ...next,
        gold: nextGold,
        maxGoldReached: Math.max(next.maxGoldReached ?? 0, nextGold),
      };
      break;
    }
    case "BONUS_MAX_HP": {
      const amount = offer.maxHpAmount ?? 0;
      const bonus = Math.max(0, amount);
      next = {
        ...next,
        playerMaxHp: next.playerMaxHp + bonus,
        playerCurrentHp: next.playerCurrentHp + bonus,
      };
      break;
    }
  }

  return {
    ...next,
    startMerchantSpentResources: spent,
    startMerchantPurchasedOfferIds: [
      ...(next.startMerchantPurchasedOfferIds ?? []),
      offer.id,
    ],
  };
}

export function completeStartMerchant(runState: RunState): RunState {
  return {
    ...runState,
    startMerchantCompleted: true,
  };
}

function buildStartMerchantCost(
  rng: RNG,
  resourcePool: Record<string, number>,
  minCost: number,
  maxCost: number
): Partial<Record<BiomeResource, number>> | null {
  const shuffledCandidates = rng.shuffle(
    Object.entries(resourcePool)
      .filter(([, amount]) => amount > 0)
      .map(([resource, amount]) => ({
        resource: resource as BiomeResource,
        amount: Math.max(0, Math.floor(amount)),
      }))
  );
  if (shuffledCandidates.length === 0) return null;

  const totalAvailable = shuffledCandidates.reduce(
    (sum, candidate) => sum + candidate.amount,
    0
  );
  if (totalAvailable < minCost) return null;

  const target = rng.nextInt(minCost, Math.min(maxCost, totalAvailable));
  const candidates = shuffledCandidates
    .map((candidate, index) => ({ ...candidate, index }))
    .sort((a, b) => {
      if (b.amount !== a.amount) return b.amount - a.amount;
      return a.index - b.index;
    });

  const selected: Array<(typeof candidates)[number]> = [];
  let coveredAmount = 0;
  for (const candidate of candidates) {
    selected.push(candidate);
    coveredAmount += candidate.amount;
    if (coveredAmount >= target) break;
  }

  if (coveredAmount < target) return null;

  const cost: Partial<Record<BiomeResource, number>> = {};
  let remainingTarget = target;
  for (let i = 0; i < selected.length; i++) {
    const candidate = selected[i]!;
    const remainingCapacity = selected
      .slice(i + 1)
      .reduce((sum, nextCandidate) => sum + nextCandidate.amount, 0);
    const minForThisResource = Math.max(1, remainingTarget - remainingCapacity);
    const maxForThisResource = Math.min(candidate.amount, remainingTarget);
    const amount =
      i === selected.length - 1
        ? remainingTarget
        : rng.nextInt(minForThisResource, maxForThisResource);
    cost[candidate.resource] = amount;
    remainingTarget -= amount;
  }

  return cost;
}

function buildStartMerchantCostForProfile(
  rng: RNG,
  resourcePool: Record<string, number>,
  profile: StartMerchantCostProfile
): Partial<Record<BiomeResource, number>> | null {
  const range = resolveStartMerchantCostRange(resourcePool, profile);
  if (!range) return null;
  return buildStartMerchantCost(rng, resourcePool, range.min, range.max);
}

export function generateStartMerchantOffers(
  runState: RunState,
  allCards: CardDefinition[],
  allAllies: AllyDefinition[],
  rng: RNG,
  characterId?: string
): StartMerchantOffer[] {
  if (runState.startMerchantCompleted) return [];
  const resourcePool = sanitizeResourcePool(
    runState.startMerchantResourcePool ?? {}
  );
  const hasAnyResource = Object.values(resourcePool).some((value) => value > 0);
  if (!hasAnyResource) return [];

  const offers: StartMerchantOffer[] = [];
  const unlockedCardIds = new Set(runState.unlockedCardIds ?? []);
  const lootLuck = getTotalLootLuck(
    runState.relicIds,
    runState.metaBonuses?.lootLuck ?? 0
  );
  const activeCharacterId = characterId ?? runState.characterId ?? "scribe";

  const cardPool = weightedSampleCardsForOffers(
    allCards.filter(
      (card) =>
        !card.isStarterCard &&
        card.isCollectible !== false &&
        matchesCardCharacter(card, activeCharacterId) &&
        (unlockedCardIds.size === 0 || unlockedCardIds.has(card.id))
    ),
    8,
    rng,
    lootLuck,
    "MERCHANT"
  );
  for (let i = 0; i < 2 && i < cardPool.length; i++) {
    const cost = buildStartMerchantCostForProfile(
      rng,
      resourcePool,
      START_MERCHANT_COST_PROFILES.CARD
    );
    if (!cost) break;
    offers.push({
      id: `start-card-${cardPool[i]!.id}`,
      type: "CARD",
      name: cardPool[i]!.name,
      description: cardPool[i]!.description,
      cardId: cardPool[i]!.id,
      cost,
    });
  }

  const relicPool = ALL_SHOP_RELICS.filter(
    (r) =>
      !runState.relicIds.includes(r.id) &&
      getShopRelicRarity(r.id) !== "BOSS" &&
      canRelicStillServe(r.id, {
        floor: runState.floor,
        metaBonuses: runState.metaBonuses ?? {},
        deck: runState.deck,
        relicIds: runState.relicIds,
        allyIds: runState.allyIds,
        characterId: runState.characterId,
      }) &&
      ((runState.unlockedRelicIds?.length ?? 0) === 0 ||
        runState.unlockedRelicIds.includes(r.id))
  );
  if (relicPool.length > 0) {
    const relic = sampleRelicsByRarity(
      relicPool.map((relic) => ({
        ...relic,
        rarity: getShopRelicRarity(relic.id),
      })),
      1,
      rng,
      lootLuck
    )[0];
    if (relic) {
      const cost = buildStartMerchantCostForProfile(
        rng,
        resourcePool,
        START_MERCHANT_COST_PROFILES.RELIC
      );
      if (cost) {
        offers.push({
          id: `start-relic-${relic.id}`,
          type: "RELIC",
          name: relic.name,
          description: relic.description,
          relicId: relic.id,
          cost,
        });
      }
    }
  }

  const capacity =
    runState.usableItemCapacity ?? GAME_CONSTANTS.MAX_USABLE_ITEMS;
  if (
    (runState.usableItems?.length ?? 0) < capacity &&
    usableItemDefinitions.length
  ) {
    const usable = rng.pick(usableItemDefinitions);
    const cost = buildStartMerchantCostForProfile(
      rng,
      resourcePool,
      START_MERCHANT_COST_PROFILES.USABLE_ITEM
    );
    if (cost) {
      offers.push({
        id: `start-usable-${usable.id}`,
        type: "USABLE_ITEM",
        name: usable.name,
        description: usable.description,
        usableItemId: usable.id,
        cost,
      });
    }
  }

  const maxAllies = Math.min(
    GAME_CONSTANTS.MAX_ALLIES,
    Math.max(0, runState.metaBonuses?.allySlots ?? 0)
  );
  if (runState.allyIds.length < maxAllies) {
    const allyPool = allAllies.filter(
      (ally) => !runState.allyIds.includes(ally.id)
    );
    if (allyPool.length > 0) {
      const ally = rng.pick(allyPool);
      const cost = buildStartMerchantCostForProfile(
        rng,
        resourcePool,
        START_MERCHANT_COST_PROFILES.ALLY
      );
      if (cost) {
        offers.push({
          id: `start-ally-${ally.id}`,
          type: "ALLY",
          name: ally.name,
          description: `${ally.maxHp} HP - ${ally.speed} SPD`,
          allyId: ally.id,
          cost,
        });
      }
    }
  }

  const goldCost = buildStartMerchantCostForProfile(
    rng,
    resourcePool,
    START_MERCHANT_COST_PROFILES.BONUS_GOLD
  );
  if (goldCost) {
    offers.push({
      id: "start-bonus-gold",
      type: "BONUS_GOLD",
      name: "Bourse d'eclaireur",
      description: "+45 or pour ce run",
      goldAmount: 45,
      cost: goldCost,
    });
  }

  const hpCost = buildStartMerchantCostForProfile(
    rng,
    resourcePool,
    START_MERCHANT_COST_PROFILES.BONUS_MAX_HP
  );
  if (hpCost) {
    offers.push({
      id: "start-bonus-hp",
      type: "BONUS_MAX_HP",
      name: "Benediction de cuir",
      description: "+12 PV max pour ce run",
      maxHpAmount: 12,
      cost: hpCost,
    });
  }

  return offers.slice(0, 7);
}

function getBaseShopRelicPrice(
  rarity: "COMMON" | "UNCOMMON" | "RARE" | "BOSS"
): number {
  switch (rarity) {
    case "BOSS":
      return 260;
    case "RARE":
      return 150;
    case "UNCOMMON":
      return 110;
    case "COMMON":
    default:
      return 80;
  }
}

const ALL_SHOP_RELICS = relicDefinitions.map((relic) => ({
  id: relic.id,
  name: relic.name,
  description: relic.description,
  price: getBaseShopRelicPrice(relic.rarity),
}));
