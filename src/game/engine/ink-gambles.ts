import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";
import {
  addFightCounter,
  getFightCounter,
  setFightCounter,
} from "./turn-counters";

/*
 * Ink spent now for later, or borrowed from the next turn: the Fool's cards.
 */

const STAIN = "stain:";
/** Turns before a stain soaks through. */
export const STAIN_DELAY = 2;
const INK_DEBT = "ink_debt";

/** Damage waiting on an enemy, with the turn when it falls. */
export function getStains(
  enemy: EnemyState
): { turn: number; damage: number }[] {
  return Object.entries(enemy.mechanicFlags ?? {})
    .filter(([key, damage]) => key.startsWith(STAIN) && damage > 0)
    .map(([key, damage]) => ({
      turn: Number(key.slice(STAIN.length)),
      damage,
    }))
    .sort((a, b) => a.turn - b.turn);
}

export function stainEnemy(
  enemy: EnemyState,
  damage: number,
  turnNumber: number
): EnemyState {
  const key = `${STAIN}${turnNumber + STAIN_DELAY}`;
  return {
    ...enemy,
    mechanicFlags: {
      ...enemy.mechanicFlags,
      [key]: (enemy.mechanicFlags?.[key] ?? 0) + damage,
    },
  };
}

/** The stains due by now, and the enemies once they are gone. */
export function collectDueStains(state: CombatState): {
  state: CombatState;
  due: { instanceId: string; damage: number }[];
} {
  const isDue = (key: string) =>
    key.startsWith(STAIN) &&
    Number(key.slice(STAIN.length)) <= state.turnNumber;
  const due = state.enemies.flatMap(
    ({ instanceId, currentHp, mechanicFlags }) => {
      const damage = Object.entries(mechanicFlags ?? {})
        .filter(([key]) => isDue(key))
        .reduce((total, [, value]) => total + value, 0);
      return currentHp > 0 && damage > 0 ? [{ instanceId, damage }] : [];
    }
  );
  if (due.length === 0) return { state, due };
  return {
    state: {
      ...state,
      enemies: state.enemies.map((enemy) => ({
        ...enemy,
        mechanicFlags: Object.fromEntries(
          Object.entries(enemy.mechanicFlags ?? {}).filter(
            ([key]) => !isDue(key)
          )
        ),
      })),
    },
    due,
  };
}

export const getInkDebt = (state: Pick<CombatState, "relicCounters">) =>
  getFightCounter(state, INK_DEBT);

export function borrowInk(state: CombatState, amount: number): CombatState {
  return addFightCounter(state, INK_DEBT, amount);
}

/** Ink borrowed last turn goes back. Nothing carries over once it is empty. */
export function repayInk(state: CombatState): CombatState {
  const debt = getInkDebt(state);
  if (debt <= 0) return state;
  return setFightCounter(
    {
      ...state,
      player: {
        ...state.player,
        inkCurrent: Math.max(0, state.player.inkCurrent - debt),
      },
    },
    INK_DEBT,
    0
  );
}
