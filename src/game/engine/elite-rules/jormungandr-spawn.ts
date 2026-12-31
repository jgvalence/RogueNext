import {
  alive,
  getLostThisTurn,
  flag,
  rememberHp,
  setFlags,
  shareOfHp,
} from "./shared";
import { markCard, unmarkCard } from "./marked-cards";
import type { EliteRule } from "./types";

/** Coils around one card each turn: it lets go when hurt enough. */
export const JORMUNGANDR_SPAWN: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { grip: shareOfHp(enemy, full ? 18 : 12) }),
  turn: (state, enemy, rng) =>
    markCard(rememberHp(state, enemy), enemy, "SQUEEZED", rng),
  sync: (state, enemy) =>
    state.markedCard &&
    (!alive(enemy) || getLostThisTurn(enemy) >= flag(enemy, "grip"))
      ? unmarkCard(state, enemy)
      : state,
  end: unmarkCard,
  badge: (_, enemy) => ({
    value: Math.max(0, flag(enemy, "grip") - getLostThisTurn(enemy)),
    max: flag(enemy, "grip"),
  }),
};
