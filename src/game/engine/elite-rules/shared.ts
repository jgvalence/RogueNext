import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import type { EnemyIntentExtraEffect } from "../enemy-intent-preview";

export const alive = (enemy: EnemyState) => enemy.currentHp > 0;
export const flag = (enemy: EnemyState, name: string) =>
  enemy.mechanicFlags?.[name] ?? 0;
export const shareOfHp = ({ maxHp }: EnemyState, percent: number) =>
  Math.max(1, Math.ceil((maxHp * percent) / 100));

export function updateElite(
  state: CombatState,
  { instanceId }: EnemyState,
  update: (enemy: EnemyState) => EnemyState
): CombatState {
  return {
    ...state,
    enemies: state.enemies.map((e) =>
      e.instanceId === instanceId ? update(e) : e
    ),
  };
}

/** The same fight when these flags already have these values. */
export function setFlags(
  state: CombatState,
  enemy: EnemyState,
  flags: Record<string, number>
): CombatState {
  return Object.entries(flags).every(([name, value]) => {
    return enemy.mechanicFlags?.[name] === value;
  })
    ? state
    : updateElite(state, enemy, (e) => ({
        ...e,
        mechanicFlags: { ...e.mechanicFlags, ...flags },
      }));
}

/** HP this elite has lost since the turn started, see `rememberHp`. */
export const getLostThisTurn = (enemy: EnemyState) =>
  Math.max(0, flag(enemy, "hpAtTurn") - Math.max(0, enemy.currentHp));
export const rememberHp = (state: CombatState, enemy: EnemyState) =>
  setFlags(state, enemy, { hpAtTurn: enemy.currentHp });

export const ownRule = (
  rule: Extract<EnemyIntentExtraEffect, { type: "OWN_RULE" }>["rule"],
  value = 0
): EnemyIntentExtraEffect => ({
  source: "ability",
  type: "OWN_RULE",
  rule,
  value,
});
