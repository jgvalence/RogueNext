import type { CombatState } from "../schemas/combat-state";

const POWER_COUNTER = "ink_rage";
const LAST_TURN_COUNTER = "ink_rage_last_turn";

/** Strength the next Ink spend of a turn will give (Rage of Ages). */
export function getInkRage(state: Pick<CombatState, "relicCounters">): number {
  return Math.max(0, state.relicCounters?.[POWER_COUNTER] ?? 0);
}

export function isInkRageReady(
  state: Pick<CombatState, "relicCounters" | "turnNumber">
): boolean {
  return (
    getInkRage(state) > 0 &&
    state.relicCounters?.[LAST_TURN_COUNTER] !== state.turnNumber
  );
}

export function addInkRage(state: CombatState, value: number): CombatState {
  return {
    ...state,
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [POWER_COUNTER]: getInkRage(state) + Math.max(0, Math.floor(value)),
    },
  };
}

/**
 * Once per turn, spending Ink gives Strength for the rest of the fight. Cards
 * call it after their own effects, so the damage shown before playing is right.
 */
export function triggerInkRage(state: CombatState): CombatState {
  if (!isInkRageReady(state)) return state;
  return {
    ...state,
    player: {
      ...state.player,
      strength: state.player.strength + getInkRage(state),
    },
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [LAST_TURN_COUNTER]: state.turnNumber,
    },
  };
}
