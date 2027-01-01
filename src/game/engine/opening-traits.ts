import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";
import { applyBuff, getBuffStacks } from "./buffs";
import { getChapterGuardianHitBonus } from "./chapter-guardian";
import { collectCombatFeedback } from "./combat-feedback";
import { getSappedDamage } from "./creature-effects";
import { getEliteHitBonus } from "./elite-rules";
import { getFinalBossCounterDamage } from "./final-boss";
import { getLateHitBonus } from "./late-enemies";
import { getPackHitBonus } from "./pack-synergies";
import { registerBorrowedEnergy } from "./pillar-effects";

export const MAX_REFRAIN_REDUCTION = 3;
export const MAX_POISON_REDUCTION = 2;
export const SCRIBE_BLOCK_PER_EXTRA_ENEMY = 8;
export const ARCHIVE_OPENING_BLOCK = 6;

/** Each hero's passive power, spent once per fight. */
const HERO_TRAITS = {
  scribe: "SCRIBE_INK",
  bibliothecaire: "BIBLIOTHECAIRE_ARCHIVE",
  griot: "GRIOT_REFRAIN",
  fou: "FOU_DEBT",
} as const;
export type HeroTraitId = (typeof HERO_TRAITS)[keyof typeof HERO_TRAITS];

export function getHeroTrait(characterId: string): HeroTraitId | undefined {
  return Object.hasOwn(HERO_TRAITS, characterId)
    ? HERO_TRAITS[characterId as keyof typeof HERO_TRAITS]
    : undefined;
}

export function getHeroTraitStatus(
  combat: Pick<CombatState, "openingTrait">
): "READY" | "ACTIVE" | "USED" {
  if (!combat.openingTrait) return "USED";
  return combat.openingTrait === "GRIOT_REFRAIN_ACTIVE" ? "ACTIVE" : "READY";
}

export function getScribeOpeningBlock(state: CombatState): number {
  if (
    state.openingTrait !== "SCRIBE_INK" ||
    getBuffStacks(state.player.buffs, "STONEBOUND") > 0
  ) {
    return 0;
  }
  const living = state.enemies.filter((enemy) => enemy.currentHp > 0).length;
  return Math.max(0, living - 2) * SCRIBE_BLOCK_PER_EXTRA_ENEMY;
}

/** Block the first archived card of the fight is about to grant. */
export function getArchiveOpeningBlock(state: CombatState): number {
  return state.openingTrait === "BIBLIOTHECAIRE_ARCHIVE" &&
    getBuffStacks(state.player.buffs, "STONEBOUND") <= 0
    ? ARCHIVE_OPENING_BLOCK
    : 0;
}

/** Block a play received from the hero's passive power, not from the card. */
export function getOpeningBlockSpent(
  before: CombatState,
  after: CombatState
): number {
  return before.openingTrait === after.openingTrait
    ? 0
    : getScribeOpeningBlock(before) + getArchiveOpeningBlock(before);
}

/** Record Energy to repay later. The Fool's first debt of a fight is erased. */
export function addEnergyDebt(
  before: CombatState,
  amount: number
): CombatState {
  if (amount <= 0) return before;
  const state = registerBorrowedEnergy(before, amount);
  if (state.openingTrait === "FOU_DEBT") {
    return { ...state, openingTrait: undefined };
  }
  return {
    ...state,
    pendingEnergyDebt: (state.pendingEnergyDebt ?? 0) + amount,
  };
}

// Evaluate each hit from current stacks, including ailments added after the beat.
// The same modifier is used for intent previews and damage resolution.
export function getEnemyHitModifier(
  state: CombatState,
  enemy: EnemyState
): number {
  const strength =
    getBuffStacks(enemy.buffs, "STRENGTH") +
    getFinalBossCounterDamage(state, enemy) +
    getPackHitBonus(state, enemy) +
    getLateHitBonus(state, enemy) +
    getEliteHitBonus(enemy) +
    getChapterGuardianHitBonus(enemy) -
    getSappedDamage(enemy);
  if (state.openingTrait !== "GRIOT_REFRAIN_ACTIVE") return strength;
  const stacks =
    Math.min(MAX_POISON_REDUCTION, getBuffStacks(enemy.buffs, "POISON")) +
    getBuffStacks(enemy.buffs, "BLEED");
  return strength - Math.min(MAX_REFRAIN_REDUCTION, stacks);
}

export function applyScribeOpening(state: CombatState): CombatState {
  if (state.openingTrait !== "SCRIBE_INK") return state;
  const enemies = state.enemies.map((enemy) => {
    // Weak is binary. Never shorten an existing application.
    if (enemy.currentHp <= 0 || getBuffStacks(enemy.buffs, "WEAK") > 0) {
      return enemy;
    }
    return { ...enemy, buffs: applyBuff(enemy.buffs, "WEAK", 1, 1) };
  });
  return collectCombatFeedback(
    state,
    { ...state, openingTrait: undefined, enemies },
    "player"
  );
}
