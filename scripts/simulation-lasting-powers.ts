import type { CardDefinition } from "../src/game/schemas/cards";
import type { CombatState } from "../src/game/schemas/combat-state";
import type { EffectType } from "../src/game/schemas/enums";

/**
 * What a power in play brings each turn, on the scale of the pilots: 1 point is
 * 1 damage dealt, 5 are 1 Strength. Guesses, shared by both pilots: a power
 * that needs an exhausted or a clog card does not answer every turn.
 */
const VALUE_PER_TURN: Partial<Record<EffectType, (value: number) => number>> = {
  KEEP_BLOCK: (value) => value * 0.4,
  DAMAGE_ON_EXHAUST: (value) => value * 0.7,
  BLOCK_EACH_TURN: (value) => value,
  THORNS_EACH_TURN: (value) => value * 3,
  DRAW_ON_CLOG_DRAWN: (value) => value * 1.5,
  THIRD_CARD_REWARD: (value) => value * 4,
  QUIET_TURN_REWARD: (value) => (4 + value * 1.8) * 0.5,
  FROST_EACH_TURN: (value) => 3 + value * 3,
  ARCHIVE_REWARD: (value) => (value + 4) * 0.5,
  STRENGTH_ON_EXHAUST: (value) => 2 + value * 0.8,
  DAMAGE_EACH_TURN: (value) => value * 1.3,
  BLOOD_EACH_TURN: (value) => value * 5 + 1.7,
  THORNS_ON_EXHAUST: (value) => (value * 3 + 1.8) * 0.8,
  STRENGTH_ON_CLOG: (value) => (value * 5 + 1.7) * 0.35,
};

const DAMAGE_PER_TURN = 20;
const LONGEST_FIGHT = 5;
/** A power whose effect the board does not show. */
const OTHER_POWER = 6;

export function getLastingValue(type: EffectType, value: number) {
  return VALUE_PER_TURN[type]?.(value);
}

function getTurnsLeft(state: CombatState): number {
  const hp = state.enemies.reduce(
    (total, enemy) => total + Math.max(0, enemy.currentHp),
    0
  );
  return Math.min(LONGEST_FIGHT, hp / DAMAGE_PER_TURN);
}

function getValuePerTurn({ relicCounters }: CombatState): number {
  return Object.entries(VALUE_PER_TURN).reduce((total, [type, getValue]) => {
    const value = relicCounters?.[`power_${type}`] ?? 0;
    return value > 0 ? total + getValue(value) : total;
  }, 0);
}

/** What the powers played between two states are still worth afterwards. */
export function scorePowersPlayed(
  before: CombatState,
  after: CombatState,
  cards: Map<string, CardDefinition>
): number {
  const countOthers = (state: CombatState) =>
    state.exhaustPile.filter(({ definitionId }) => {
      const def = cards.get(definitionId);
      return (
        def?.type === "POWER" &&
        !def.effects.some((effect) => VALUE_PER_TURN[effect.type])
      );
    }).length;
  return (
    (getValuePerTurn(after) - getValuePerTurn(before)) * getTurnsLeft(after) +
    (countOthers(after) - countOthers(before)) * OTHER_POWER
  );
}
