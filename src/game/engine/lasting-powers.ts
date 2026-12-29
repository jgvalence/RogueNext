import type { CombatState } from "../schemas/combat-state";
import type { EffectType } from "../schemas/enums";
import { isClogCardDefinitionId } from "./status-cards";
import { addTurnCounter, getTurnCounter } from "./turn-counters";

/** Power effects that stay active until the end of the fight. */
export const LASTING_POWERS = [
  "KEEP_BLOCK",
  "DAMAGE_ON_EXHAUST",
  "BLOCK_EACH_TURN",
  "THORNS_EACH_TURN",
  "DRAW_ON_CLOG_DRAWN",
  "THIRD_CARD_REWARD",
  "QUIET_TURN_REWARD",
  "FROST_EACH_TURN",
  "ARCHIVE_REWARD",
  "STRENGTH_ON_EXHAUST",
  "DAMAGE_EACH_TURN",
  "BLOOD_EACH_TURN",
  "THORNS_ON_EXHAUST",
  "STRENGTH_ON_CLOG",
] as const satisfies readonly EffectType[];
export type LastingPower = (typeof LASTING_POWERS)[number];

type Counters = Pick<CombatState, "relicCounters">;

const counterKey = (power: LastingPower) => `power_${power}`;

export function isLastingPower(type: EffectType): type is LastingPower {
  return (LASTING_POWERS as readonly EffectType[]).includes(type);
}

/** Total strength of a power in play; two copies add up. */
export function getLastingPower(state: Counters, power: LastingPower): number {
  return Math.max(0, state.relicCounters?.[counterKey(power)] ?? 0);
}

export function addLastingPower(
  state: CombatState,
  power: LastingPower,
  value: number
): CombatState {
  return {
    ...state,
    relicCounters: {
      ...(state.relicCounters ?? {}),
      [counterKey(power)]:
        getLastingPower(state, power) + Math.max(0, Math.floor(value)),
    },
  };
}

/**
 * How many times a power limited per turn still answers `wanted` calls, and the
 * state once those are counted.
 */
export function takePowerUses(
  state: CombatState,
  power: LastingPower,
  wanted: number,
  limit: number
): { state: CombatState; uses: number } {
  const uses = Math.max(
    0,
    Math.min(wanted, limit - getTurnCounter(state, power))
  );
  return { state: uses ? addTurnCounter(state, power, uses) : state, uses };
}

/** Ink from a power, never above what the hero can hold. */
export function gainPowerInk(state: CombatState, amount: number): CombatState {
  const { player } = state;
  const ink = Math.max(0, Math.min(amount, player.inkMax - player.inkCurrent));
  return {
    ...state,
    analyticsInkGenerated: (state.analyticsInkGenerated ?? 0) + ink,
    player: { ...player, inkCurrent: player.inkCurrent + ink },
  };
}

/** Anansi's Codex: the first Status or Curse of a turn is worth something. */
export function rewardClog(state: CombatState): CombatState {
  const strength = getLastingPower(state, "STRENGTH_ON_CLOG");
  if (strength <= 0) return state;
  const { state: counted, uses } = takePowerUses(
    state,
    "STRENGTH_ON_CLOG",
    1,
    1
  );
  if (uses === 0) return state;
  return gainPowerInk(
    {
      ...counted,
      player: {
        ...counted.player,
        strength: counted.player.strength + strength,
      },
    },
    1
  );
}

const countClogs = (state: CombatState) =>
  [state.hand, state.drawPile, state.discardPile, state.exhaustPile].reduce(
    (total, pile) =>
      total +
      pile.filter((card) => isClogCardDefinitionId(card.definitionId)).length,
    0
  );

/** Whoever added it, and to whichever pile: a new Status or Curse counts. */
export function rewardReceivedClog(
  before: CombatState,
  after: CombatState
): CombatState {
  return getLastingPower(before, "STRENGTH_ON_CLOG") > 0 &&
    countClogs(after) > countClogs(before)
    ? rewardClog(after)
    : after;
}

/** Block the hero carries into the next turn thanks to a power or a card. */
export function getKeptBlock(state: CombatState): number {
  return Math.min(
    state.player.block,
    getLastingPower(state, "KEEP_BLOCK") +
      getTurnCounter(state, "KEEP_BLOCK_NEXT_TURN")
  );
}
