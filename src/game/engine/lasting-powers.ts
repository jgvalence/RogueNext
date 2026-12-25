import type { CombatState } from "../schemas/combat-state";
import type { EffectType } from "../schemas/enums";

/** Power effects that stay active until the end of the fight. */
export const LASTING_POWERS = [
  "KEEP_BLOCK",
  "DAMAGE_ON_EXHAUST",
  "BLOCK_EACH_TURN",
  "THORNS_EACH_TURN",
  "DRAW_ON_CLOG_DRAWN",
  "THIRD_CARD_REWARD",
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

/** Block the hero carries into the next turn thanks to a power. */
export function getKeptBlock(state: CombatState): number {
  return Math.min(state.player.block, getLastingPower(state, "KEEP_BLOCK"));
}
