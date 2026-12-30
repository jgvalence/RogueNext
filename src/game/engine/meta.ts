import type { BiomeType, BiomeResource } from "../schemas/enums";
import type { ComputedMetaBonuses, Histoire, MetaBonus } from "../schemas/meta";
import { DEFAULT_META_BONUSES } from "../schemas/meta";
import type { CombatState } from "../schemas/combat-state";
import { histoireDefinitions } from "../data/histoires";
import { GAME_CONSTANTS } from "../constants";
import { SHORT_FLOOR } from "./floor-format";
import { grantStoryDiscounts } from "./story-discounts";

/**
 * Biome → ressource principale produite par ce biome.
 */
export const BIOME_RESOURCE: Record<BiomeType, BiomeResource> = {
  LIBRARY: "PAGES",
  VIKING: "RUNES",
  GREEK: "LAURIERS",
  EGYPTIAN: "GLYPHES",
  LOVECRAFTIAN: "FRAGMENTS",
  AZTEC: "OBSIDIENNE",
  CELTIC: "AMBRE",
  RUSSIAN: "SCEAUX",
  AFRICAN: "MASQUES",
};

/**
 * Ressources permanentes par difficulté (index = D0 à D5). Seuls les élites et
 * les boss paient : la D0 rapporte peu, chaque difficulté rapporte plus que la
 * précédente. Un combat ordinaire donne de l'or et une carte, rien de permanent.
 * Celles des boss dépendent de la longueur des étages : voir floor-format.ts.
 */
export const RESOURCES_PER_ELITE = [1, 2, 2, 3, 3, 4] as const;

/** Ressources gagnées pour un combat, dans la monnaie de son biome. */
export function getResourcesForCombat(
  biome: BiomeType,
  isElite: boolean,
  isBoss: boolean,
  difficultyLevel: number,
  resourcesPerBoss: readonly number[] = SHORT_FLOOR.resourcesPerBoss
): Partial<Record<BiomeResource, number>> {
  if (!isElite && !isBoss) return {};
  const amounts = isBoss ? resourcesPerBoss : RESOURCES_PER_ELITE;
  const level = Math.min(
    amounts.length - 1,
    Math.max(0, Math.floor(difficultyLevel))
  );
  return { [BIOME_RESOURCE[biome]]: amounts[level] };
}

/** Ressources d'autres royaumes demandées pour une ressource manquante. */
export const STORY_EXCHANGE_RATE = 2;

export interface StoryPayment {
  /** Ce qui sera débité, toutes ressources comprises. */
  debit: Partial<Record<BiomeResource, number>>;
  /** Ce qui remplace les ressources manquantes ; vide si rien ne manque. */
  exchanged: Partial<Record<BiomeResource, number>>;
}

/**
 * Comment payer une histoire : d'abord avec ses propres ressources, puis à deux
 * pour une avec les autres, en puisant dans les plus abondantes. `null` quand
 * même l'échange ne suffit pas.
 */
export function planStoryPayment(
  resources: Record<string, number>,
  cost: Histoire["cout"]
): StoryPayment | null {
  const debit: StoryPayment["debit"] = {};
  let missing = 0;
  for (const [key, price = 0] of Object.entries(cost)) {
    const resource = key as BiomeResource;
    const owned = Math.min(price, Math.max(0, resources[resource] ?? 0));
    debit[resource] = owned;
    missing += price - owned;
  }

  const exchanged: StoryPayment["exchanged"] = {};
  let due = missing * STORY_EXCHANGE_RATE;
  // The account also keeps counters among its resources: only currencies pay.
  const others = Object.values(BIOME_RESOURCE)
    .filter((resource) => !(resource in cost))
    .sort((a, b) => (resources[b] ?? 0) - (resources[a] ?? 0));
  for (const resource of others) {
    const taken = Math.min(due, Math.max(0, resources[resource] ?? 0));
    if (taken <= 0) continue;
    exchanged[resource] = taken;
    debit[resource] = taken;
    due -= taken;
  }
  return due > 0 ? null : { debit, exchanged };
}

const MAX_EXTRA_HP = 15;
const MAX_FLAT_HEAL = 4;
const GOLD_PER_SPARE_HP = 0.5;
const GOLD_PER_SPARE_HEAL = 2;

/**
 * Agrège les bonus de toutes les histoires débloquées en un objet plat.
 * Le slot 1 est toujours disponible (pouvoir de base du personnage).
 */
export function computeMetaBonuses(
  unlockedStoryIds: string[]
): ComputedMetaBonuses {
  const result = { ...DEFAULT_META_BONUSES };
  const unlockedSlots = new Set<number>([1]);

  const storyMap = new Map(histoireDefinitions.map((h) => [h.id, h]));

  for (const id of new Set(unlockedStoryIds)) {
    const histoire = storyMap.get(id);
    if (!histoire) continue;
    applyBonusToComputed(result, histoire.bonus, unlockedSlots);
  }

  // Story-specific passive described in "Le Griot Immortel".
  if (unlockedStoryIds.includes("le_griot_immortel")) {
    result.allyHpPercent += 25;
  }

  // Horizontal unlocks should broaden a run more than raw stats decide it.
  // These caps retain meaningful story bonuses while preventing their stacks
  // from making a fresh profile feel like a different difficulty mode.
  // What several stories give past the cap becomes starting gold.
  const spareHp = Math.max(0, result.extraHp - MAX_EXTRA_HP);
  const spareHeal = Math.max(0, result.healAfterCombatFlat - MAX_FLAT_HEAL);
  result.startingGold +=
    Math.floor(spareHp * GOLD_PER_SPARE_HP) + spareHeal * GOLD_PER_SPARE_HEAL;
  result.extraHp = Math.min(result.extraHp, MAX_EXTRA_HP);
  result.startingStrength = Math.min(result.startingStrength, 2);
  result.startingBlock = Math.min(result.startingBlock, 5);
  result.attackBonus = Math.min(result.attackBonus, 1);
  result.startingRegen = Math.min(result.startingRegen, 1);
  result.healAfterCombatFlat = Math.min(
    result.healAfterCombatFlat,
    MAX_FLAT_HEAL
  );
  result.extraDraw = Math.min(result.extraDraw, 1);
  result.extraHandAtStart = Math.min(result.extraHandAtStart, 1);
  result.extraCardRewardChoices = Math.min(result.extraCardRewardChoices, 1);

  result.unlockedPowerSlots = Array.from(unlockedSlots).sort((a, b) => a - b);
  return result;
}

/** What a story adds, and the gold its part past the cap turned into. */
export type StoryGain = MetaBonus & { spareGold?: number };

/**
 * What a story would really add to the player's bonuses, once the caps of
 * `computeMetaBonuses` are applied. Past the cap, all that is left is the gold.
 */
export function getStoryBonusGain(
  unlockedStoryIds: string[],
  histoire: Histoire
): StoryGain {
  const { bonus } = histoire;
  if (!("value" in bonus)) return bonus;
  const before = computeMetaBonuses(unlockedStoryIds);
  const after = computeMetaBonuses([...unlockedStoryIds, histoire.id]);
  const key = bonus.type
    .toLowerCase()
    .replace(/_([a-z])/g, (_, letter: string) =>
      letter.toUpperCase()
    ) as keyof ComputedMetaBonuses;
  const value = Number(after[key]) - Number(before[key]);
  const gold = after.startingGold - before.startingGold;
  if (bonus.type === "STARTING_GOLD" || gold === 0) {
    return { ...bonus, value } as MetaBonus;
  }
  return value > 0
    ? ({ ...bonus, value, spareGold: gold } as StoryGain)
    : { type: "STARTING_GOLD", value: gold, spareGold: gold };
}

function applyBonusToComputed(
  result: ComputedMetaBonuses,
  bonus: MetaBonus,
  unlockedSlots: Set<number>
): void {
  switch (bonus.type) {
    case "EXTRA_DRAW":
      result.extraDraw += bonus.value;
      break;
    case "EXTRA_ENERGY_MAX":
      result.extraEnergyMax = Math.min(1, result.extraEnergyMax + bonus.value);
      break;
    case "EXTRA_INK_MAX":
      result.extraInkMax += bonus.value;
      break;
    case "INK_PER_CARD_CHANCE":
      result.inkPerCardChance += bonus.value;
      break;
    case "INK_PER_CARD_VALUE":
      result.inkPerCardValue += bonus.value;
      break;
    case "STARTING_INK":
      result.startingInk += bonus.value;
      break;
    case "STARTING_BLOCK":
      result.startingBlock += bonus.value;
      break;
    case "STARTING_STRENGTH":
      result.startingStrength += bonus.value;
      break;
    case "STARTING_FOCUS":
      result.startingFocus += bonus.value;
      break;
    case "STARTING_REGEN":
      result.startingRegen += bonus.value;
      break;
    case "FIRST_HIT_DAMAGE_REDUCTION":
      result.firstHitDamageReduction += bonus.value;
      break;
    case "EXTRA_HP":
      result.extraHp += bonus.value;
      break;
    case "EXTRA_HAND_AT_START":
      result.extraHandAtStart += bonus.value;
      break;
    case "FIRST_INK_DISCOUNT":
      result.firstInkDiscount += bonus.value;
      break;
    case "COSTLY_CARD_DISCOUNT":
      result.costlyCardDiscount += bonus.value;
      break;
    case "ATTACK_BONUS":
      result.attackBonus += bonus.value;
      break;
    case "ALLY_HP":
      result.allyHp += bonus.value;
      break;
    case "ALLY_SLOTS":
      result.allySlots = Math.min(
        GAME_CONSTANTS.MAX_ALLIES,
        result.allySlots + bonus.value
      );
      break;
    case "STARTING_GOLD":
      result.startingGold += bonus.value;
      break;
    case "EXTRA_CARD_REWARD_CHOICES":
      result.extraCardRewardChoices += bonus.value;
      break;
    case "RELIC_DISCOUNT":
      result.relicDiscount += bonus.value;
      break;
    case "LOOT_LUCK":
      result.lootLuck += bonus.value;
      break;
    case "UNLOCK_POWER_SLOT":
      unlockedSlots.add(bonus.slot);
      break;
    case "HEAL_AFTER_COMBAT":
      result.healAfterCombat += bonus.value;
      break;
    case "HEAL_AFTER_ELITE_OR_BOSS":
      result.healAfterEliteOrBoss += bonus.value;
      break;
    case "HEAL_AFTER_COMBAT_FLAT":
      result.healAfterCombatFlat += bonus.value;
      break;
    case "EXHAUST_KEEP_CHANCE":
      result.exhaustKeepChance = Math.min(
        100,
        result.exhaustKeepChance + bonus.value
      );
      break;
    case "SURVIVAL_ONCE":
      result.survivalOnce = true;
      break;
    case "FREE_UPGRADE_PER_RUN":
      result.freeUpgradePerRun = true;
      break;
    case "STARTING_UNCOMMON_CARD_CHOICE":
      result.startingUncommonCardChoice = true;
      break;
    case "STARTING_RARE_CARD":
      result.startingRareCard = true;
      break;
    case "REWARD_REROLLS":
      result.rewardRerolls += bonus.value;
      break;
    case "ELITE_RELIC_CHOICES":
      result.eliteRelicChoices += bonus.value;
      break;
    case "STARTING_CARD_REMOVAL":
      result.startingCardRemoval = true;
      break;
    case "STARTING_ITEMS":
      result.startingItems += bonus.value;
      break;
    case "START_OPTIONS":
      result.startOptions += bonus.value;
      break;
    case "REALM_CHOICES":
      result.realmChoices += bonus.value;
      break;
    case "CARD_REFUSAL_GOLD":
      result.cardRefusalGold += bonus.value;
      break;
  }
}

/**
 * Applique les MetaBonuses au PlayerState au début d'un combat.
 * Seuls les bonus "combat init" sont appliqués ici.
 * Les bonus complexes (HEAL_AFTER_COMBAT, etc.) sont gérés ailleurs.
 */
export function applyMetaBonusesToCombat(
  state: CombatState,
  bonuses: ComputedMetaBonuses
): CombatState {
  const p = state.player;
  const discounted = grantStoryDiscounts(state, bonuses);
  return {
    ...discounted,
    player: {
      ...p,
      energyMax: p.energyMax + bonuses.extraEnergyMax,
      energyCurrent: p.energyCurrent + bonuses.extraEnergyMax,
      inkMax: p.inkMax + bonuses.extraInkMax,
      inkCurrent: Math.min(
        p.inkMax + bonuses.extraInkMax,
        p.inkCurrent + bonuses.startingInk
      ),
      inkPerCardChance: Math.min(
        100,
        p.inkPerCardChance + bonuses.inkPerCardChance
      ),
      inkPerCardValue: Math.max(0, p.inkPerCardValue + bonuses.inkPerCardValue),
      regenPerTurn: Math.max(0, p.regenPerTurn + bonuses.startingRegen),
      firstHitDamageReductionPercent: Math.min(
        100,
        p.firstHitDamageReductionPercent + bonuses.firstHitDamageReduction
      ),
      drawCount: p.drawCount + bonuses.extraDraw,
      strength: p.strength + bonuses.startingStrength,
      focus: p.focus + bonuses.startingFocus,
      block: p.block + bonuses.startingBlock,
    },
  };
}
