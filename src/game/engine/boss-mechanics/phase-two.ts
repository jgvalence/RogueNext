import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import { PHASE_GATE_FLAG } from "../damage";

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

/** Bosses that fell before anyone saw their phase 2, from D1 on. */
const GATED_BOSSES: readonly string[] = [
  "baba_yaga_hut",
  "cernunnos_shade",
  "dagda_shadow",
  "hydra_aspect",
  "medusa",
];
const PHASE_GATE_LEVEL = 1;

/** Blows stop at the HP of phase 2, until the boss acts and enters it. */
export function closePhaseGate(
  enemy: EnemyState,
  difficultyLevel = 0
): EnemyState {
  if (
    difficultyLevel < PHASE_GATE_LEVEL ||
    !GATED_BOSSES.includes(enemy.definitionId)
  )
    return enemy;
  return {
    ...enemy,
    mechanicFlags: {
      ...enemy.mechanicFlags,
      [PHASE_GATE_FLAG]: getPhaseTwoHp(enemy, difficultyLevel),
    },
  };
}

/**
 * When the turn of the hero starts. Poison goes past the gate after the boss
 * has acted: without this, no blow of the whole turn would count.
 */
export function openReachedGates(state: CombatState): CombatState {
  const isReached = (e: EnemyState) =>
    hasPhaseGate(e) && e.currentHp <= e.mechanicFlags![PHASE_GATE_FLAG]!;
  if (!state.enemies.some(isReached)) return state;
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      isReached(e)
        ? { ...e, mechanicFlags: { ...e.mechanicFlags, [PHASE_GATE_FLAG]: 0 } }
        : e
    ),
  };
}

export const hasPhaseGate = (enemy: EnemyState): boolean =>
  (enemy.mechanicFlags?.[PHASE_GATE_FLAG] ?? 0) > 0;

export function hasEnteredPhaseTwo(enemy: EnemyState): boolean {
  return (enemy.mechanicFlags?.[`${enemy.definitionId}_phase2`] ?? 0) > 0;
}
