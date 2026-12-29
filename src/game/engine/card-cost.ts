import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { getBuffStacks } from "./buffs";
import { addTurnCounter, getTurnCounter } from "./turn-counters";

const ARCHIVE_MOVES = "archive_moves";

/** Cards sent to the archives, or taken back from them or from the discard. */
export function countArchiveMoves(
  state: CombatState,
  count: number
): CombatState {
  return count > 0 ? addTurnCounter(state, ARCHIVE_MOVES, count) : state;
}

/** What `costReduction` counts, as it stands now. */
function getReductionSource(
  state: CombatState,
  { per }: NonNullable<CardDefinition["costReduction"]>
): number {
  switch (per) {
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
  printed: number
): number {
  if (!state || !costReduction) return printed;
  const steps = Math.floor(
    getReductionSource(state, costReduction) / costReduction.step
  );
  return Math.min(printed, Math.max(1, printed - steps));
}
