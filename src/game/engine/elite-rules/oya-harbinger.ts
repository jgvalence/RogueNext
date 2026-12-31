import { isRealCard } from "./marked-cards";
import { alive, flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

/** Her wind weighs on the right of the hand: these cards cost 1 more. */
export const OYA_HARBINGER: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { gusts: full ? 2 : 1 }),
  turn: (state, enemy) => ({
    ...state,
    windedCardIds: state.hand
      .filter(isRealCard)
      .slice(-flag(enemy, "gusts"))
      .map(({ instanceId }) => instanceId),
  }),
  sync: (state, enemy) =>
    !alive(enemy) && state.windedCardIds
      ? { ...state, windedCardIds: undefined }
      : state,
  badge: (_, enemy) => ({
    value: flag(enemy, "gusts"),
    count: flag(enemy, "gusts"),
  }),
};
