import { GAME_CONSTANTS } from "../constants";
import type { CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";
import type { EffectType } from "../schemas/enums";
import type { EnemyAbility, EnemyState } from "../schemas/entities";
import { moveCardToDiscard } from "./deck";
import { gainInk } from "./ink-gain";
import { isClogCardDefinitionId } from "./status-cards";
import { getStoryDiscount, spendStoryDiscount } from "./story-discounts";
import {
  addTurnCounter,
  getTurnCounter,
  setTurnCounter,
} from "./turn-counters";

/*
 * What the cards drawn from the creatures of the bestiary do, when no other
 * card does it: each one keeps something of the creature it studies.
 */

const DEAD = "dead_at_start";
const VANISHED = "enemies_vanished";
const RETURNS = "returns:";
/** For the whole fight: a card comes back by itself only once. */
const HAS_RETURNED = "returned:";
/** On an enemy: damage each blow of its next attack loses. */
const SAPPED = "sapped";

export const CREATURE_EFFECTS = [
  "FREE_INKED_CARD",
  "NEXT_INK_DISCOUNT",
  "KEEP_BLOCK_NEXT_TURN",
  "DRAW_IF_TARGET_HAS_DEBUFF",
  "POISON_ON_WEAK_ATTACK",
  "SAP_NEXT_ATTACK",
  "DISCARD_CHOICE",
  "RETURN_NEXT_TURN",
  "KILL_REWARD",
  "EXHAUST_CLOGS_IN_DISCARD",
  "DAMAGE_IF_ATTACK_PLAYED",
  "DAMAGE_PER_CARD_IN_HAND",
  "BLOCK_PER_CARD_PLAYED",
  "DAMAGE_WITHOUT_BLOCK",
  "BLOCK_WITH_BLOCK",
  "STRENGTH_IF_ENEMY_DIED",
] as const satisfies readonly EffectType[];
export type CreatureEffect = (typeof CREATURE_EFFECTS)[number];

export function isCreatureEffect(type: EffectType): type is CreatureEffect {
  return (CREATURE_EFFECTS as readonly EffectType[]).includes(type);
}

/** Bonuses for the current turn, in the order the hero's badges show them. */
export const TURN_BONUSES = [
  "FREE_INKED_CARD",
  "NEXT_INK_DISCOUNT",
  "ALLY_GUARD",
  "POISON_ON_WEAK_ATTACK",
  "KEEP_BLOCK_NEXT_TURN",
] as const;
export type TurnBonus = (typeof TURN_BONUSES)[number];

export const getTurnBonus = (
  state: Pick<CombatState, "relicCounters">,
  bonus: TurnBonus
) => getTurnCounter(state, bonus);
export const addTurnBonus = (
  state: CombatState,
  bonus: TurnBonus,
  value: number
) => addTurnCounter(state, bonus, value);

/** The cards in hand besides the one being played, which is still there. */
export const countOtherHandCards = (
  { hand }: Pick<CombatState, "hand">,
  playedCardId?: string
): number =>
  hand.filter(({ instanceId }) => instanceId !== playedCardId).length;

/** A card with two halves, one for each side of the hero's Block, plays one. */
export const keepHalfPlayed = (
  effects: readonly Effect[],
  hasBlock: boolean
): Effect[] =>
  effects.filter(
    ({ type }) =>
      type !== (hasBlock ? "DAMAGE_WITHOUT_BLOCK" : "BLOCK_WITH_BLOCK")
  );

/** The cards played this turn, with the one being played. */
export const countPlaysWithThisCard = (
  state: Pick<CombatState, "relicCounters">
): number => getTurnCounter(state, "plays") + 1;

/** Ink a card costs now that the hero may have a discount. */
export function getInkCost(state: CombatState, printed: number): number {
  if (isNextInkFree(state)) return 0;
  return Math.max(
    0,
    printed -
      getTurnBonus(state, "NEXT_INK_DISCOUNT") -
      getStoryDiscount(state, "FIRST_INK_DISCOUNT")
  );
}

/** Palimpsest: the next card played with Ink costs none, and is exhausted. */
export const isNextInkFree = (state: CombatState) =>
  getTurnBonus(state, "FREE_INKED_CARD") > 0;

/** The discounts are for one card, whether it needed all of them or not. */
export function spendInkDiscount(
  state: CombatState,
  printed: number
): CombatState {
  if (printed <= 0) return state;
  if (isNextInkFree(state)) return addTurnCounter(state, "FREE_INKED_CARD", -1);
  const next = spendStoryDiscount(state, "FIRST_INK_DISCOUNT");
  return getTurnBonus(next, "NEXT_INK_DISCOUNT") > 0
    ? setTurnCounter(next, "NEXT_INK_DISCOUNT", 0)
    : next;
}

const countDead = (state: CombatState) =>
  state.enemies.filter((enemy) => enemy.currentHp <= 0).length;

export function rememberDeadEnemies(state: CombatState): CombatState {
  return setTurnCounter(state, DEAD, countDead(state));
}

/** An enemy that leaves the fight as it falls is not there to be counted. */
export const registerVanishedEnemy = (state: CombatState): CombatState =>
  addTurnCounter(state, VANISHED, 1);

export function hasEnemyDiedThisTurn(state: CombatState): boolean {
  return (
    countDead(state) + getTurnCounter(state, VANISHED) >
    getTurnCounter(state, DEAD)
  );
}

/** The card being played comes back to the hand at the start of the next turn. */
export function scheduleReturn(
  state: CombatState,
  instanceId: string
): CombatState {
  if (state.relicCounters?.[HAS_RETURNED + instanceId]) return state;
  return setTurnCounter(
    {
      ...state,
      relicCounters: {
        ...(state.relicCounters ?? {}),
        [HAS_RETURNED + instanceId]: 1,
      },
    },
    RETURNS + instanceId,
    1
  );
}

/** Read `before` the turn forgets its counters. A full hand leaves them be. */
export function returnScheduledCards(
  before: CombatState,
  after: CombatState
): CombatState {
  const returns = (card: CardInstance) =>
    getTurnCounter(before, RETURNS + card.instanceId) > 0;
  const back = [...after.discardPile, ...after.drawPile]
    .filter(returns)
    .slice(0, Math.max(0, GAME_CONSTANTS.MAX_HAND_SIZE - after.hand.length));
  if (back.length === 0) return after;
  const stays = (card: CardInstance) => !back.includes(card);
  return {
    ...after,
    hand: [...after.hand, ...back],
    discardPile: after.discardPile.filter(stays),
    drawPile: after.drawPile.filter(stays),
  };
}

export const getSappedDamage = (enemy: EnemyState): number =>
  Math.max(0, enemy.mechanicFlags?.[SAPPED] ?? 0);

export function sapNextAttack(enemy: EnemyState, value: number): EnemyState {
  return {
    ...enemy,
    mechanicFlags: {
      ...enemy.mechanicFlags,
      [SAPPED]: getSappedDamage(enemy) + value,
    },
  };
}

export const isAttackAbility = (ability: EnemyAbility): boolean =>
  ability.effects.some(
    ({ type }) => type === "DAMAGE" || type === "DAMAGE_PER_TARGET_BLOCK"
  );

/** An attack uses the penalty up; anything else leaves it for later. */
export function recoverFromSap(
  enemy: EnemyState,
  ability: EnemyAbility
): EnemyState {
  if (getSappedDamage(enemy) === 0 || !isAttackAbility(ability)) return enemy;
  const { [SAPPED]: _spent, ...mechanicFlags } = enemy.mechanicFlags ?? {};
  return { ...enemy, mechanicFlags };
}

/** The hero has to pick a card to discard before anything else. */
export function askForDiscard(
  state: CombatState,
  ink: number,
  playedCardId?: string
): CombatState {
  return state.hand.some((card) => card.instanceId !== playedCardId)
    ? { ...state, pendingHandDiscard: { ink } }
    : state;
}

/** Discarding a Status or a Curse pays: the Ink of the card, and 1 Energy. */
export function resolveHandDiscard(
  state: CombatState,
  instanceId: string
): CombatState {
  const { pendingHandDiscard: pending, ...rest } = state;
  const card = state.hand.find((entry) => entry.instanceId === instanceId);
  if (!pending || !card) return state;
  const frozen = state.playerDisruption.frozenHandCardIds ?? [];
  const discarded: CombatState = {
    ...moveCardToDiscard(rest, instanceId),
    playerDisruption: {
      ...state.playerDisruption,
      frozenHandCardIds: frozen.filter((id) => id !== instanceId),
    },
    // One card fewer in hand: one fewer to exhaust when it was too full.
    pendingHandOverflowExhaust: Math.max(
      0,
      (state.pendingHandOverflowExhaust ?? 0) - 1
    ),
  };
  if (!isClogCardDefinitionId(card.definitionId)) return discarded;
  return gainInk(
    {
      ...discarded,
      player: {
        ...discarded.player,
        energyCurrent: discarded.player.energyCurrent + 1,
      },
    },
    pending.ink
  );
}
