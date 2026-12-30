import type { CombatState } from "../schemas/combat-state";
import type { ComputedMetaBonuses } from "../schemas/meta";
import { getFightCounter, setFightCounter } from "./turn-counters";

/*
 * Restored stories that make one card of each fight cheaper. The fight keeps
 * what is left of them, so a story restored later never changes a running one.
 */

/** From this price on, a card is a costly one. */
export const COSTLY_CARD_ENERGY = 3;

/** In the order the hero's badges show them. */
export const STORY_DISCOUNTS = [
  "FIRST_INK_DISCOUNT",
  "COSTLY_CARD_DISCOUNT",
] as const;
export type StoryDiscount = (typeof STORY_DISCOUNTS)[number];

const PREFIX = "story:";

export const getStoryDiscount = (
  state: Pick<CombatState, "relicCounters">,
  discount: StoryDiscount
) => getFightCounter(state, PREFIX + discount);

export function spendStoryDiscount(
  state: CombatState,
  discount: StoryDiscount
): CombatState {
  return getStoryDiscount(state, discount) > 0
    ? setFightCounter(state, PREFIX + discount, 0)
    : state;
}

export function grantStoryDiscounts(
  state: CombatState,
  bonuses: Pick<ComputedMetaBonuses, "firstInkDiscount" | "costlyCardDiscount">
): CombatState {
  const granted: Record<StoryDiscount, number | undefined> = {
    FIRST_INK_DISCOUNT: bonuses.firstInkDiscount,
    COSTLY_CARD_DISCOUNT: bonuses.costlyCardDiscount,
  };
  return STORY_DISCOUNTS.reduce((next, discount) => {
    const value = granted[discount] ?? 0;
    return value > 0 ? setFightCounter(next, PREFIX + discount, value) : next;
  }, state);
}
