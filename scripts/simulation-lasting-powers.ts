import { buildCardDefsMap } from "../src/game/data";
import { getLivingAllies } from "../src/game/engine/ally-actions";
import { getBuffStacks } from "../src/game/engine/buffs";
import { getInkDebt, getStains } from "../src/game/engine/ink-gambles";
import { servesPillar } from "../src/game/engine/pillar-offers";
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
  INK_ON_ALLY_ACTION: (value) => value * 1.4,
  BLOCK_ON_ALLY_ACTION: (value) => value * 0.4,
  DAMAGE_ON_INK_OVERFLOW: (value) => value * 1.2,
  BLOCK_ON_INK_OVERFLOW: (value) => value * 1.2,
  POISON_ON_EXHAUST: (value) => value * 1.1,
  SHORT_REFRAIN: (value) => value * 4,
  INK_ON_REFRAIN: (value) => value * 1.2,
  DAMAGE_ON_UPGRADE: (value) => value * 1.2,
  BLEED_ON_REFRAIN: () => 3.5,
  BLEED_BEFORE_REFRAIN: (value) => value * 2,
  CYCLE_EACH_TURN: (value) => value * 2,
  DAMAGE_ON_RANDOM_DISCARD: (value) => value * 1.2,
  DAMAGE_ON_HEAL: (value) => value * 0.35,
  COSTLY_CARD_REWARD: (value) => (value * 3.5 + 6) * 0.4,
  HERO_BLOCK_ON_ALLY_ACTION: (value) => value,
};

const DAMAGE_PER_TURN = 20;
const LONGEST_FIGHT = 5;
/** A power whose effect the board does not show. */
const OTHER_POWER = 6;

export function getLastingValue(type: EffectType, value: number) {
  return VALUE_PER_TURN[type]?.(value);
}

/** Counter that marks the fight used to judge the cards of a reward. */
export const DRAFT_SAMPLE = "draft_sample";
const PLAYS_PER_TURN = 4;
const definitions = buildCardDefsMap();

/** Cards played each turn that set a pillar off, read from what is left. */
function getTriggersPerTurn(state: CombatState, pillarId: string): number {
  const cards = [...state.hand, ...state.drawPile, ...state.discardPile];
  const servants = cards.filter(({ definitionId }) => {
    const card = definitions.get(definitionId);
    return card && servesPillar(pillarId, card);
  }).length;
  return (PLAYS_PER_TURN * servants) / Math.max(1, cards.length);
}

const living = (state: CombatState) =>
  state.enemies.filter((enemy) => enemy.currentHp > 0);

/** Same scale as above, for powers that one deck feeds and another does not. */
const VALUE_IN_DECK: Partial<
  Record<EffectType, (value: number, state: CombatState) => number>
> = {
  DAMAGE_ON_UPGRADE: (value, state) =>
    value * living(state).length * getTriggersPerTurn(state, "scriptorium"),
  // The Refrain closes two turns out of three, on what already bleeds.
  BLEED_ON_REFRAIN: (_, state) =>
    0.65 *
    living(state).reduce(
      (total, { buffs }) =>
        total +
        getBuffStacks(buffs, "BLEED") +
        getTriggersPerTurn(state, "blood_drum") * 2,
      0
    ),
  BLEED_BEFORE_REFRAIN: (value, state) => value * 1.5 * living(state).length,
  DAMAGE_ON_RANDOM_DISCARD: (value, state) =>
    value * (1 + getTriggersPerTurn(state, "tottering_pile") * 0.5),
  DAMAGE_ON_HEAL: (value, state) =>
    Math.min(value, 5 * getTriggersPerTurn(state, "herbarium")) *
    living(state).length,
  COSTLY_CARD_REWARD: (value, state) =>
    (value * 4 + 7) * Math.min(1, getTriggersPerTurn(state, "lectern")),
  HERO_BLOCK_ON_ALLY_ACTION: (value, state) =>
    value * Math.max(1, getLivingAllies(state).length),
};

function getTurnsLeft(state: CombatState): number {
  const hp = state.enemies.reduce(
    (total, enemy) => total + Math.max(0, enemy.currentHp),
    0
  );
  return Math.min(LONGEST_FIGHT, hp / DAMAGE_PER_TURN);
}

/** `board` is the same for both states compared: only the powers differ. */
function getValuePerTurn(
  { relicCounters }: CombatState,
  board: CombatState
): number {
  return Object.entries(VALUE_PER_TURN).reduce((total, [type, getValue]) => {
    const value = relicCounters?.[`power_${type}`] ?? 0;
    if (value <= 0) return total;
    // A card on offer is judged for the deck it could make, not for the sample.
    const inDeck = board.relicCounters?.[DRAFT_SAMPLE]
      ? undefined
      : VALUE_IN_DECK[type as EffectType]?.(value, board);
    return total + (inDeck ?? getValue(value));
  }, 0);
}

/** An action like Nibble, each turn it stands. */
const ALLY_ACTION = 4;
const ALLY_HP = 0.4;
const STAIN = 0.8;
const INK_OWED = 1.2;

/** What waits outside the hero's board: allies, stains, Ink to give back. */
export function scoreSetups(before: CombatState, after: CombatState): number {
  const turns = getTurnsLeft(after);
  const getValue = (state: CombatState) =>
    getLivingAllies(state).reduce(
      (total, ally) => total + turns * ALLY_ACTION + ally.currentHp * ALLY_HP,
      0
    ) +
    state.enemies.reduce((total, enemy) => {
      const damage = getStains(enemy).reduce((sum, s) => sum + s.damage, 0);
      return total + Math.min(Math.max(0, enemy.currentHp), damage) * STAIN;
    }, 0) -
    getInkDebt(state) * INK_OWED;
  return getValue(after) - getValue(before);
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
    (getValuePerTurn(after, after) - getValuePerTurn(before, after)) *
      getTurnsLeft(after) +
    (countOthers(after) - countOthers(before)) * OTHER_POWER
  );
}
