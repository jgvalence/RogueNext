import { CombatFeedbackSchema } from "./combat-feedback";
import { z } from "zod";
import { CardInstanceSchema } from "./cards";
import { UsableItemInstanceSchema } from "./items";
import {
  PlayerStateSchema,
  EnemyStateSchema,
  AllyStateSchema,
} from "./entities";
import { BiomeType, InkPowerType } from "./enums";

export const CombatPhase = z.enum([
  "PLAYER_TURN",
  "ALLIES_ENEMIES_TURN",
  "COMBAT_WON",
  "COMBAT_LOST",
]);
export type CombatPhase = z.infer<typeof CombatPhase>;

export const DrawDebugEventSchema = z.object({
  turnNumber: z.number().int().min(1),
  phase: CombatPhase,
  source: z.enum(["PLAYER", "ENEMY", "SYSTEM"]),
  reason: z.string(),
  requested: z.number().int().min(0),
  movedToHand: z.number().int().min(0),
  movedToDiscard: z.number().int().min(0),
  exhaustedOverflow: z.number().int().min(0),
  handBefore: z.number().int().min(0),
  handAfter: z.number().int().min(0),
  pendingOverflowAfter: z.number().int().min(0),
});
export type DrawDebugEvent = z.infer<typeof DrawDebugEventSchema>;

export const TurnDisruptionSchema = z.object({
  extraCardCost: z.number().int().default(0),
  drawPenalty: z.number().int().default(0),
  drawsToDiscardRemaining: z.number().int().default(0),
  freezeNextDrawsRemaining: z.number().int().default(0),
  frozenHandCardIds: z.array(z.string()).default([]),
  disabledInkPowers: z
    .array(z.union([InkPowerType, z.literal("ALL")]))
    .default([]),
});
export type TurnDisruption = z.infer<typeof TurnDisruptionSchema>;

export const CardRedactionTypeSchema = z.enum(["COST", "TEXT"]);
export type CardRedactionType = z.infer<typeof CardRedactionTypeSchema>;

export const CardRedactionSchema = z.object({
  cardInstanceId: z.string(),
  sourceEnemyDefinitionId: z.string(),
  type: CardRedactionTypeSchema,
});
export type CardRedaction = z.infer<typeof CardRedactionSchema>;

export const CombatEncounterContextSchema = z.object({
  biome: BiomeType.optional(),
  bossDefinitionId: z.string().optional(),
});
export type CombatEncounterContext = z.infer<
  typeof CombatEncounterContextSchema
>;

export const CombatStateSchema = z.object({
  feedback: CombatFeedbackSchema.optional(),
  floor: z.number().int().default(1),
  difficultyLevel: z.number().int().min(0).optional(),
  openingTrait: z
    .enum([
      "SCRIBE_INK",
      "BIBLIOTHECAIRE_ARCHIVE",
      "GRIOT_REFRAIN",
      "GRIOT_REFRAIN_ACTIVE",
      "FOU_DEBT",
    ])
    .optional(),
  finalBossChallenge: z
    .object({
      bossInstanceId: z.string(),
      intentIndex: z.number().int().min(0),
      prevented: z.boolean().optional(),
      counterGuard: z.number().int().nonnegative().optional(),
      counterDamage: z.number().int().nonnegative().optional(),
    })
    .optional(),
  // Attacks can be rewritten with Ink: copied from the run at combat start.
  rewritingEnabled: z.boolean().optional(),
  rewriteUsed: z.boolean().optional(),
  enemyDamageScale: z.number().default(1),
  turnNumber: z.number().int().default(1),
  analyticsStartHp: z.number().int().optional(),
  analyticsInkGenerated: z.number().int().min(0).default(0),
  analyticsInkSpent: z.number().int().min(0).default(0),
  analyticsInkedCardsPlayed: z.number().int().min(0).default(0),
  analyticsCardPlays: z.record(z.string(), z.number().int().min(0)).default({}),
  analyticsCardModePlays: z
    .record(z.string(), z.number().int().min(0))
    .default({}),
  analyticsInkPowerUses: z
    .record(z.string(), z.number().int().min(0))
    .default({}),
  phase: CombatPhase.default("PLAYER_TURN"),
  player: PlayerStateSchema,
  allies: z.array(AllyStateSchema).default([]),
  // Sent away by a card: out of this fight, back in the run afterwards.
  alliesAway: z.array(AllyStateSchema).optional(),
  enemies: z.array(EnemyStateSchema),
  drawPile: z.array(CardInstanceSchema),
  hand: z.array(CardInstanceSchema),
  discardPile: z.array(CardInstanceSchema),
  exhaustPile: z.array(CardInstanceSchema).default([]),
  pendingHandOverflowExhaust: z.number().int().min(0).default(0),
  // A card to discard by choice, and the Ink a Status or a Curse gives back.
  pendingHandDiscard: z
    .object({ ink: z.number().int().nonnegative() })
    .optional(),
  drawDebugHistory: z.array(DrawDebugEventSchema).default([]),
  inkPowerUsedThisTurn: z.boolean().default(false),
  usedInkPowersThisTurn: z.array(InkPowerType).optional(),
  firstHitReductionUsed: z.boolean().default(false),
  playerDisruption: TurnDisruptionSchema.default({}),
  nextPlayerDisruption: TurnDisruptionSchema.default({}),
  cardRedactions: z.array(CardRedactionSchema).optional(),
  petrifiedCardCostBonuses: z
    .record(z.string(), z.number().int().min(0))
    .optional(),
  webbedCardIds: z.array(z.string()).optional(),
  encounterContext: CombatEncounterContextSchema.optional(),
  relicFlags: z.record(z.string(), z.boolean()).optional(),
  relicCounters: z.record(z.string(), z.number()).optional(),
  relicModifiers: z
    .object({
      playerVulnerableDamageMultiplier: z.number().optional(),
      enemyVulnerableDamageMultiplier: z.number().optional(),
      playerPoisonDamageMultiplier: z.number().optional(),
      enemyPoisonDamageMultiplier: z.number().optional(),
      playerBleedDamageMultiplier: z.number().optional(),
      enemyBleedDamageMultiplier: z.number().optional(),
    })
    .optional(),
  nextCardDoubleDamage: z.boolean().optional(),
  lastPlayedCardDefinitionId: z.string().optional(),
  lastPlayedCardType: z.enum(["ATTACK", "SKILL", "POWER"]).optional(),
  rhythmStreak: z.number().int().min(0).default(0),
  pendingEnergyDebt: z.number().int().min(0).default(0),
  archivedCards: z.array(CardInstanceSchema).default([]),
  retainedHandCardIds: z.array(z.string()).optional(),
  revealedDrawCards: z.number().int().min(0).default(0),
  // What the rules of some ordinary enemies keep: see `ordinary-rules.ts`.
  lastPlayedCardInstanceId: z.string().optional(),
  swallowedCards: z
    .array(z.object({ enemyId: z.string(), card: CardInstanceSchema }))
    .optional(),
  gazedCardId: z.string().optional(),
  stolenItems: z
    .array(z.object({ enemyId: z.string(), item: UsableItemInstanceSchema }))
    .optional(),
  goldCarriedOff: z.number().int().min(0).optional(),
  // The card an elite watches in hand, and those its wind weighs on.
  markedCard: z
    .object({
      enemyId: z.string(),
      cardId: z.string(),
      mark: z.enum(["CALLED", "SQUEEZED"]),
    })
    .optional(),
  windedCardIds: z.array(z.string()).optional(),
  // Struck out by the Censor: they come back if he rises again.
  erasedCards: z.array(CardInstanceSchema).optional(),
});
type ParsedCombatState = z.infer<typeof CombatStateSchema>;
export type CombatState = Omit<
  ParsedCombatState,
  | "analyticsStartHp"
  | "analyticsInkGenerated"
  | "analyticsInkSpent"
  | "analyticsInkedCardsPlayed"
  | "analyticsCardPlays"
  | "analyticsCardModePlays"
  | "analyticsInkPowerUses"
  | "rhythmStreak"
  | "pendingEnergyDebt"
  | "archivedCards"
  | "revealedDrawCards"
> & {
  analyticsStartHp?: number;
  analyticsInkGenerated?: number;
  analyticsInkSpent?: number;
  analyticsInkedCardsPlayed?: number;
  analyticsCardPlays?: Record<string, number>;
  analyticsCardModePlays?: Record<string, number>;
  analyticsInkPowerUses?: Record<string, number>;
  rhythmStreak?: number;
  pendingEnergyDebt?: number;
  archivedCards?: z.infer<typeof CardInstanceSchema>[];
  revealedDrawCards?: number;
};
