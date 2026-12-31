import { moveCardToExhaust } from "../deck";
import { alive, flag, setFlags } from "./shared";
import { markCard, unmarkCard } from "./marked-cards";
import type { EliteRule } from "./types";

/** Calls one card each turn: play it, or she takes it and hits harder. */
export const VALKYRIE: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { callAnger: full ? 40 : 25 }),
  turn: (state, enemy, rng) => markCard(state, enemy, "CALLED", rng),
  card: (state, enemy, { instanceId }) =>
    state.markedCard?.cardId === instanceId ? unmarkCard(state, enemy) : state,
  sync: (state, enemy) =>
    !alive(enemy) && state.markedCard ? unmarkCard(state, enemy) : state,
  // The mark leaves with the card, her anger stays until she strikes.
  end: (state) => {
    const { markedCard } = state;
    if (!markedCard) return state;
    return {
      ...moveCardToExhaust(state, markedCard.cardId),
      markedCard: undefined,
    };
  },
  strike: (_, enemy) => ({
    percent: flag(enemy, "marks") ? flag(enemy, "callAnger") : 0,
  }),
  badge: (_, enemy) => ({ value: flag(enemy, "callAnger") }),
};
