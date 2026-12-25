import type { CombatState } from "../schemas/combat-state";
import { applyBuff } from "./buffs";
import { drawCards } from "./deck";
import { applyBlockToTarget, damageAllEnemies } from "./effects";
import { getLastingPower } from "./lasting-powers";
import type { RNG } from "./rng";

const PLAYS_COUNTER = "power_turn_plays";
const REWARDED_PLAY = 3;

/**
 * Each card exhausted between two states hurts every enemy. The power is read
 * before the change: the card that grants it does not set it off itself.
 */
export function triggerExhaustDamage(
  before: CombatState,
  after: CombatState
): CombatState {
  const damage = getLastingPower(before, "DAMAGE_ON_EXHAUST");
  const exhausted = after.exhaustPile.length - before.exhaustPile.length;
  let current = after;
  for (let i = 0; damage > 0 && i < exhausted; i += 1) {
    current = damageAllEnemies(current, damage);
  }
  return current;
}

/** Counts the play, and rewards the third card of a turn once. */
export function registerCardPlay(
  before: CombatState,
  after: CombatState,
  rng: RNG
): CombatState {
  const plays = (after.relicCounters?.[PLAYS_COUNTER] ?? 0) + 1;
  const counted: CombatState = {
    ...after,
    relicCounters: { ...(after.relicCounters ?? {}), [PLAYS_COUNTER]: plays },
  };
  const reward = getLastingPower(before, "THIRD_CARD_REWARD");
  if (reward <= 0 || plays !== REWARDED_PLAY) return counted;
  const ink = Math.min(
    reward,
    Math.max(0, counted.player.inkMax - counted.player.inkCurrent)
  );
  return drawCards(
    {
      ...counted,
      analyticsInkGenerated: (counted.analyticsInkGenerated ?? 0) + ink,
      player: {
        ...counted.player,
        inkCurrent: counted.player.inkCurrent + ink,
      },
    },
    reward,
    rng,
    "PLAYER",
    "POWER:THIRD_CARD_REWARD"
  );
}

/** Gifts received at the start of each player turn. */
export function applyTurnStartPowers(state: CombatState): CombatState {
  let current: CombatState = {
    ...state,
    relicCounters: { ...(state.relicCounters ?? {}), [PLAYS_COUNTER]: 0 },
  };
  const block = getLastingPower(state, "BLOCK_EACH_TURN");
  if (block > 0) {
    current = applyBlockToTarget(current, "player", block, 0, "player");
  }
  const thorns = getLastingPower(state, "THORNS_EACH_TURN");
  if (thorns > 0) {
    current = {
      ...current,
      player: {
        ...current.player,
        buffs: applyBuff(current.player.buffs, "THORNS", thorns),
      },
    };
  }
  return current;
}
