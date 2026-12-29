import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { getBuffStacks } from "./buffs";
import { REFRAINS_CLOSED } from "./rhythm";
import {
  addFightCounter,
  addTurnCounter,
  getFightCounter,
  getTurnCounter,
} from "./turn-counters";

const ARCHIVE_MOVES = "archive_moves";

/** Cards sent to the archives, or taken back from them or from the discard. */
export function countArchiveMoves(
  state: CombatState,
  count: number
): CombatState {
  return count > 0 ? addTurnCounter(state, ARCHIVE_MOVES, count) : state;
}

const ARCHIVED_TURNS = "archived_turns:";

/** A card back from the archives remembers the turn it spent there. */
export function countArchivedTurn(
  state: CombatState,
  instanceId: string
): CombatState {
  return addFightCounter(state, ARCHIVED_TURNS + instanceId, 1);
}

/** What `costReduction` counts, as it stands now. */
function getReductionSource(
  state: CombatState,
  { per }: NonNullable<CardDefinition["costReduction"]>,
  instanceId: string | undefined
): number {
  switch (per) {
    case "ALLY":
      return state.allies.some((ally) => ally.currentHp > 0) ? 1 : 0;
    case "REFRAIN":
      return getFightCounter(state, REFRAINS_CLOSED);
    case "ARCHIVED_TURN":
      return instanceId
        ? getFightCounter(state, ARCHIVED_TURNS + instanceId)
        : 0;
    // The card itself is still in the hand, but does not count.
    case "UPGRADED_IN_HAND":
      return state.hand.filter(
        (card) => card.upgraded && card.instanceId !== instanceId
      ).length;
    case "ARCHIVE_MOVE":
      return getTurnCounter(state, ARCHIVE_MOVES);
    // The most affected enemy, so that the card has one price for all targets.
    case "ENEMY_DOT":
      return Math.max(
        0,
        ...state.enemies
          .filter((enemy) => enemy.currentHp > 0)
          .map(
            ({ buffs }) =>
              getBuffStacks(buffs, "POISON") + getBuffStacks(buffs, "BLEED")
          )
      );
  }
}

/** Energy printed on a card, minus what the fight takes off: never below 1. */
export function getCardEnergyCost(
  state: CombatState | undefined,
  { costReduction }: Pick<CardDefinition, "costReduction">,
  printed: number,
  instanceId?: string
): number {
  if (!state || !costReduction) return printed;
  const steps = Math.floor(
    getReductionSource(state, costReduction, instanceId) / costReduction.step
  );
  return Math.min(printed, Math.max(1, printed - steps));
}
