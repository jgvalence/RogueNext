import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";
import { applyBuff, getBuffStacks } from "./buffs";
import { collectCombatFeedback } from "./combat-feedback";
import { getFinalBossCounterDamage } from "./final-boss";

export const MAX_REFRAIN_REDUCTION = 3;
export const MAX_POISON_REDUCTION = 2;
export const SCRIBE_BLOCK_PER_EXTRA_ENEMY = 8;

/** Heroes with a passive power, spent once per fight. The others have none. */
const HERO_TRAITS = {
  scribe: "SCRIBE_INK",
  griot: "GRIOT_REFRAIN",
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

// Evaluate each hit from current stacks, including ailments added after the beat.
// The same modifier is used for intent previews and damage resolution.
export function getEnemyHitModifier(
  state: CombatState,
  enemy: EnemyState
): number {
  const strength =
    getBuffStacks(enemy.buffs, "STRENGTH") +
    getFinalBossCounterDamage(state, enemy);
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
