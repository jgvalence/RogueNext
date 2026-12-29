import type { CombatState } from "../schemas/combat-state";
import { damageAllEnemies } from "./effects";
import { getLastingPower } from "./lasting-powers";

/**
 * Ink never goes above what the hero can hold. With Overflow in play, what is
 * lost that way strikes every enemy.
 */
export function addInk(state: CombatState, amount: number): CombatState {
  const { player } = state;
  const gained = Math.max(0, amount);
  const kept = Math.min(gained, Math.max(0, player.inkMax - player.inkCurrent));
  const filled: CombatState = {
    ...state,
    player: { ...player, inkCurrent: player.inkCurrent + kept },
  };
  const damage = getLastingPower(state, "DAMAGE_ON_INK_OVERFLOW");
  return damage > 0 && gained > kept
    ? damageAllEnemies(filled, damage * (gained - kept))
    : filled;
}

/** Same gain, counted in the statistics of the fight. */
export function gainInk(state: CombatState, amount: number): CombatState {
  const next = addInk(state, amount);
  return {
    ...next,
    analyticsInkGenerated:
      (next.analyticsInkGenerated ?? 0) +
      next.player.inkCurrent -
      state.player.inkCurrent,
  };
}
