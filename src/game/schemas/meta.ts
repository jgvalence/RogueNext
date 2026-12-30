import { z } from "zod";
import { BiomeResource, BiomeType } from "./enums";

// ---------------------------------------------------------------------------
// MetaBonus — tous les types de bonus permanents possibles
// ---------------------------------------------------------------------------

export const MetaBonusSchema = z.discriminatedUnion("type", [
  // Bonuses appliqués à l'initialisation du combat
  z.object({ type: z.literal("EXTRA_DRAW"), value: z.number().int() }),
  z.object({ type: z.literal("EXTRA_ENERGY_MAX"), value: z.number().int() }),
  z.object({ type: z.literal("EXTRA_INK_MAX"), value: z.number().int() }),
  z.object({ type: z.literal("INK_PER_CARD_CHANCE"), value: z.number().int() }),
  z.object({ type: z.literal("INK_PER_CARD_VALUE"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_INK"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_BLOCK"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_STRENGTH"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_FOCUS"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_REGEN"), value: z.number().int() }),
  z.object({
    type: z.literal("FIRST_HIT_DAMAGE_REDUCTION"),
    value: z.number().int(),
  }),
  z.object({ type: z.literal("EXTRA_HP"), value: z.number().int() }),
  z.object({ type: z.literal("EXTRA_HAND_AT_START"), value: z.number().int() }),
  // Une seule fois par combat
  z.object({ type: z.literal("FIRST_INK_DISCOUNT"), value: z.number().int() }),
  z.object({
    type: z.literal("COSTLY_CARD_DISCOUNT"),
    value: z.number().int(),
  }),
  // Bonuses appliqués à la création du run
  z.object({ type: z.literal("STARTING_GOLD"), value: z.number().int() }),
  z.object({
    type: z.literal("EXTRA_CARD_REWARD_CHOICES"),
    value: z.number().int(),
  }),
  // Unlock de slot de pouvoir (peu importe le personnage actif)
  z.object({
    type: z.literal("UNLOCK_POWER_SLOT"),
    slot: z.union([z.literal(2), z.literal(3)]),
  }),
  // Post-combat and other passive bonuses
  z.object({ type: z.literal("HEAL_AFTER_COMBAT"), value: z.number() }),
  z.object({ type: z.literal("HEAL_AFTER_ELITE_OR_BOSS"), value: z.number() }),
  z.object({ type: z.literal("HEAL_AFTER_COMBAT_FLAT"), value: z.number() }),
  z.object({ type: z.literal("EXHAUST_KEEP_CHANCE"), value: z.number() }),
  z.object({ type: z.literal("SURVIVAL_ONCE") }),
  z.object({ type: z.literal("FREE_UPGRADE_PER_RUN") }),
  z.object({ type: z.literal("ATTACK_BONUS"), value: z.number().int() }),
  z.object({ type: z.literal("ALLY_SLOTS"), value: z.number().int() }),
  z.object({ type: z.literal("ALLY_HP"), value: z.number().int() }),
  z.object({ type: z.literal("RELIC_DISCOUNT"), value: z.number() }),
  z.object({ type: z.literal("LOOT_LUCK"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_UNCOMMON_CARD_CHOICE") }),
  z.object({ type: z.literal("STARTING_RARE_CARD") }),
  z.object({ type: z.literal("REWARD_REROLLS"), value: z.number().int() }),
  // Des choix en plus, plutôt que de la puissance
  z.object({ type: z.literal("ELITE_RELIC_CHOICES"), value: z.number().int() }),
  z.object({ type: z.literal("STARTING_CARD_REMOVAL") }),
  z.object({ type: z.literal("STARTING_ITEMS"), value: z.number().int() }),
  z.object({ type: z.literal("START_OPTIONS"), value: z.number().int() }),
  z.object({ type: z.literal("REALM_CHOICES"), value: z.number().int() }),
  z.object({ type: z.literal("CARD_REFUSAL_GOLD"), value: z.number().int() }),
]);
export type MetaBonus = z.infer<typeof MetaBonusSchema>;

// ---------------------------------------------------------------------------
// Histoire — une œuvre à débloquer dans la bibliothèque
// ---------------------------------------------------------------------------

export const HistoireSchema = z.object({
  id: z.string(),
  titre: z.string(),
  auteur: z.string().optional(),
  biome: BiomeType,
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  cout: z.record(BiomeResource, z.number().int()),
  prerequis: z.array(z.string()),
  bonus: MetaBonusSchema,
  description: z.string(),
  visuel: z.enum(["livre", "parchemin", "tablette", "grimoire"]),
});
export type Histoire = z.infer<typeof HistoireSchema>;

// ---------------------------------------------------------------------------
// MetaProgress — état persisté par utilisateur en base de données
// ---------------------------------------------------------------------------

export const MetaProgressSchema = z.object({
  resources: z.record(z.string(), z.number().int()).default({}),
  unlockedStoryIds: z.array(z.string()).default([]),
  totalRuns: z.number().int().nonnegative().default(0),
  winsByDifficulty: z.record(z.string(), z.number().int()).optional(),
  bestTimeByDifficultyMs: z.record(z.string(), z.number().int()).optional(),
  /** Display only: resources the run in progress will still debit. */
  reservedResources: z.record(z.string(), z.number().int()).optional(),
});
export type MetaProgress = z.infer<typeof MetaProgressSchema>;

// ---------------------------------------------------------------------------
// ComputedMetaBonuses — agrégat plat de tous les bonus actifs d'un joueur
// Calculé depuis MetaProgress au moment de la création d'un run
// ---------------------------------------------------------------------------

export const ComputedMetaBonusesSchema = z.object({
  // Combat init bonuses
  extraDraw: z.number().int().default(0),
  extraEnergyMax: z.number().int().default(0),
  extraInkMax: z.number().int().default(0),
  inkPerCardChance: z.number().int().default(0),
  inkPerCardValue: z.number().int().default(0),
  startingInk: z.number().int().default(0),
  startingBlock: z.number().int().default(0),
  startingStrength: z.number().int().default(0),
  startingFocus: z.number().int().default(0),
  startingRegen: z.number().int().default(0),
  firstHitDamageReduction: z.number().int().default(0),
  extraHp: z.number().int().default(0),
  extraHandAtStart: z.number().int().default(0),
  firstInkDiscount: z.number().int().default(0),
  costlyCardDiscount: z.number().int().default(0),
  attackBonus: z.number().int().default(0),
  allySlots: z.number().int().default(0),
  allyHpPercent: z.number().int().default(0),
  allyHp: z.number().int().default(0),
  // Run init bonuses
  startingGold: z.number().int().default(0),
  extraCardRewardChoices: z.number().int().default(0),
  relicDiscount: z.number().default(0),
  lootLuck: z.number().int().default(0),
  // Slots de pouvoirs débloqués (slot 1 toujours disponible)
  unlockedPowerSlots: z.array(z.number().int().min(1).max(3)).default([1]),
  // Complex bonuses
  healAfterCombat: z.number().default(0), // % of max HP healed after each combat
  healAfterEliteOrBoss: z.number().default(0), // additional % of max HP
  healAfterCombatFlat: z.number().default(0), // flat HP healed after each combat
  exhaustKeepChance: z.number().default(0), // % chance to not exhaust
  survivalOnce: z.boolean().default(false),
  freeUpgradePerRun: z.boolean().default(false),
  startingUncommonCardChoice: z.boolean().default(false),
  startingRareCard: z.boolean().default(false),
  rewardRerolls: z.number().int().default(0),
  eliteRelicChoices: z.number().int().default(0),
  startingCardRemoval: z.boolean().default(false),
  startingItems: z.number().int().default(0),
  startOptions: z.number().int().default(0),
  realmChoices: z.number().int().default(0),
  cardRefusalGold: z.number().int().default(0),
});
export type ComputedMetaBonuses = z.infer<typeof ComputedMetaBonusesSchema>;

export const DEFAULT_META_BONUSES: ComputedMetaBonuses =
  ComputedMetaBonusesSchema.parse({});
