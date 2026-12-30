import type { EnemyState } from "../../schemas/entities";

/** From this difficulty on, a boss does not wait for half its HP. */
export const EARLY_PHASE_TWO_LEVEL = 5;

/** The HP at which a boss enters phase 2: half, two thirds in D5. */
export function getPhaseTwoHp(
  { maxHp }: Pick<EnemyState, "maxHp">,
  difficultyLevel = 0
): number {
  return Math.floor(
    difficultyLevel >= EARLY_PHASE_TWO_LEVEL ? (maxHp * 2) / 3 : maxHp / 2
  );
}

export function hasEnteredPhaseTwo(enemy: EnemyState): boolean {
  return (enemy.mechanicFlags?.[`${enemy.definitionId}_phase2`] ?? 0) > 0;
}
