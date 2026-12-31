import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import { getCostliestCardId, releaseSwallowedCards } from "../ordinary-rules";
import { getFightCounter, INK_BURNT } from "../turn-counters";
import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const countHeld = ({ swallowedCards = [] }: CombatState, enemy: EnemyState) =>
  swallowedCards.filter(({ enemyId }) => enemyId === enemy.instanceId).length;

const getInkGone = (state: CombatState) =>
  (state.analyticsInkSpent ?? 0) + getFightCounter(state, INK_BURNT);

/** Takes the costliest card of the hand: spending Ink makes it let go. */
export const MI_GO_SURGEON: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { jars: full ? 2 : 1 }),
  turn: (state, enemy) => {
    const id = getCostliestCardId(state);
    const card = state.hand.find(({ instanceId }) => instanceId === id);
    const next = setFlags(state, enemy, {
      inkSeen: getInkGone(state),
    });
    if (!card || countHeld(state, enemy) >= flag(enemy, "jars")) return next;
    return {
      ...next,
      hand: next.hand.filter((entry) => entry !== card),
      swallowedCards: [
        ...(next.swallowedCards ?? []),
        { enemyId: enemy.instanceId, card },
      ],
    };
  },
  sync: (state, enemy) => {
    const inkGone = getInkGone(state);
    if (inkGone <= flag(enemy, "inkSeen")) return state;
    return releaseSwallowedCards(
      setFlags(state, enemy, { inkSeen: inkGone }),
      ({ enemyId }) => enemyId !== enemy.instanceId
    );
  },
  badge: (state, enemy) => ({
    value: countHeld(state, enemy),
    max: flag(enemy, "jars"),
  }),
};
