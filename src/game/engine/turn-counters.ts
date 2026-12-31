import type { CombatState } from "../schemas/combat-state";

/** Counters of the hero's current turn, forgotten when the next one starts. */
const TURN_PREFIX = "power_turn_";

type Counters = Pick<CombatState, "relicCounters">;

export function getTurnCounter(state: Counters, name: string): number {
  return Math.max(0, state.relicCounters?.[TURN_PREFIX + name] ?? 0);
}

export function setTurnCounter(
  state: CombatState,
  name: string,
  value: number
): CombatState {
  return {
    ...state,
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [TURN_PREFIX + name]: value,
    },
  };
}

export function addTurnCounter(
  state: CombatState,
  name: string,
  value: number
): CombatState {
  return setTurnCounter(state, name, getTurnCounter(state, name) + value);
}

/** Ink that cards made the hero lose, on top of `analyticsInkSpent`. */
export const INK_BURNT = "ink_burnt";

/** Counters kept until the end of the fight. */
export function getFightCounter(state: Counters, name: string): number {
  return Math.max(0, state.relicCounters?.[name] ?? 0);
}

export function setFightCounter(
  state: CombatState,
  name: string,
  value: number
): CombatState {
  return {
    ...state,
    relicCounters: { ...(state.relicCounters ?? {}), [name]: value },
  };
}

export function addFightCounter(
  state: CombatState,
  name: string,
  value: number
): CombatState {
  return setFightCounter(state, name, getFightCounter(state, name) + value);
}

export function forgetTurnCounters(state: CombatState): CombatState {
  return {
    ...state,
    relicCounters: Object.fromEntries(
      Object.entries(state.relicCounters ?? {}).filter(
        ([key]) => !key.startsWith(TURN_PREFIX)
      )
    ),
  };
}
