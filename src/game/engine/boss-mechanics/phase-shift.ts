import { CENSOR_ID } from "../../data/censor";
import type { CombatState } from "../../schemas/combat-state";
import type { EnemyDefinition, EnemyState } from "../../schemas/entities";
import { getBuffStacks } from "../buffs";
import { CENSOR_LAST_PHASE, getCensorPhaseHp } from "../elite-rules/the-censor";
import { MISBOUND_ID } from "../../data/misbound";
import { maybeTriggerBossPhase } from "./index";
import { getPhaseTwoHp, hasEnteredPhaseTwo } from "./phase-two";

/** Which phase a boss is in. Null for whoever has only one. */
export function getBossPhase(enemy: EnemyState): number | null {
  if (!enemy.isBoss || enemy.definitionId === MISBOUND_ID) return null;
  if (enemy.definitionId === CENSOR_ID)
    return enemy.mechanicFlags?.censorPhase || null;
  return hasEnteredPhaseTwo(enemy) ? 2 : 1;
}

/** The HP at which its next phases start, the nearest first. */
export function getComingPhaseHps(
  enemy: EnemyState,
  difficultyLevel = 0
): number[] {
  const phase = getBossPhase(enemy);
  if (phase === null || enemy.currentHp <= 0) return [];
  if (enemy.definitionId !== CENSOR_ID)
    return phase === 1 ? [getPhaseTwoHp(enemy, difficultyLevel)] : [];
  return Array.from({ length: CENSOR_LAST_PHASE - phase }, (_, index) =>
    getCensorPhaseHp(enemy, phase + index)
  );
}

/** The boss is low enough: its next action starts by the change of phase. */
export function isBossPhaseDue(
  state: CombatState,
  enemyInstanceId: string
): boolean {
  const enemy = state.enemies.find((e) => e.instanceId === enemyInstanceId);
  return Boolean(
    enemy &&
    enemy.definitionId !== CENSOR_ID &&
    getBossPhase(enemy) === 1 &&
    enemy.currentHp > 0 &&
    getBuffStacks(enemy.buffs, "STUN") <= 0 &&
    enemy.currentHp <= getPhaseTwoHp(enemy, state.difficultyLevel)
  );
}

/**
 * The change of phase alone, so that the screen can tell it before the blow.
 * The action that follows finds it done and changes nothing more.
 */
export function enterBossPhase(
  state: CombatState,
  enemyInstanceId: string,
  enemyDefs?: Map<string, EnemyDefinition>
): CombatState {
  const enemy = state.enemies.find((e) => e.instanceId === enemyInstanceId);
  return enemy && isBossPhaseDue(state, enemyInstanceId)
    ? maybeTriggerBossPhase(state, enemy, enemyDefs)
    : state;
}
