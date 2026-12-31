import { getCardDefinitionById } from "../data";
import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { getBuffStacks } from "./buffs";
import { getCardUpgrade } from "./card-upgrades";
import { REFRAINS_CLOSED } from "./rhythm";
import {
  COSTLY_CARD_ENERGY,
  getStoryDiscount,
  spendStoryDiscount,
} from "./story-discounts";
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

/** Energy printed on a card, minus what the card itself takes off. */
function getOwnEnergyCost(
  state: CombatState,
  { costReduction }: Pick<CardDefinition, "costReduction">,
  printed: number,
  instanceId?: string
): number {
  if (!costReduction) return printed;
  const steps = Math.floor(
    getReductionSource(state, costReduction, instanceId) / costReduction.step
  );
  return Math.min(printed, Math.max(1, printed - steps));
}

/** Energy printed on a card, minus what the fight takes off: never below 1. */
export function getCardEnergyCost(
  state: CombatState | undefined,
  card: Pick<CardDefinition, "costReduction">,
  printed: number,
  instanceId?: string
): number {
  if (!state) return printed;
  const cost = getOwnEnergyCost(state, card, printed, instanceId);
  // The wind of an elite weighs on some cards of the hand.
  const wind = instanceId && state.windedCardIds?.includes(instanceId) ? 1 : 0;
  return cost >= COSTLY_CARD_ENERGY
    ? Math.max(1, cost - getStoryDiscount(state, "COSTLY_CARD_DISCOUNT")) + wind
    : cost + wind;
}

/** What a card of the hand costs right now, its upgrade included. */
export function getHandCardCost(
  state: CombatState,
  { definitionId, instanceId, upgraded, upgradeBranch }: CardInstance
): number {
  const definition = getCardDefinitionById(definitionId);
  if (!definition) return 0;
  const { energyCost = definition.energyCost } = upgraded
    ? getCardUpgrade(definition, upgradeBranch ?? "A")
    : definition;
  return getCardEnergyCost(state, definition, energyCost, instanceId);
}

/** The story's discount is for the first costly card of the fight. */
export function spendCostlyCardDiscount(
  before: CombatState,
  current: CombatState,
  card: Pick<CardDefinition, "costReduction">,
  printed: number,
  instanceId: string
): CombatState {
  return getOwnEnergyCost(before, card, printed, instanceId) >=
    COSTLY_CARD_ENERGY
    ? spendStoryDiscount(current, "COSTLY_CARD_DISCOUNT")
    : current;
}
