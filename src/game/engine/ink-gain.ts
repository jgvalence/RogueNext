import type { CombatState } from "../schemas/combat-state";
import { applyBlockToTarget, damageAllEnemies } from "./effects";
import { getLastingPower } from "./lasting-powers";

/**
 * Ink never goes above what the hero can hold. What is lost that way becomes
 * Block with Blotter in play, and strikes every enemy with Overflow.
 */
export function addInk(state: CombatState, amount: number): CombatState {
  const { player } = state;
  const gained = Math.max(0, amount);
  const kept = Math.min(gained, Math.max(0, player.inkMax - player.inkCurrent));
  const filled: CombatState = {
    ...state,
    player: { ...player, inkCurrent: player.inkCurrent + kept },
  };
  const lost = gained - kept;
  if (lost <= 0) return filled;
  const block = getLastingPower(state, "BLOCK_ON_INK_OVERFLOW");
  const guarded =
    block > 0
      ? applyBlockToTarget(filled, "player", block * lost, 0, "player")
      : filled;
  const damage = getLastingPower(state, "DAMAGE_ON_INK_OVERFLOW");
  return damage > 0 ? damageAllEnemies(guarded, damage * lost) : guarded;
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
