import type { CardInstance } from "../../schemas/cards";
import type { CombatState } from "../../schemas/combat-state";
import { getHandCardCost } from "../card-cost";
import { moveCardToExhaust } from "../deck";
import { isRealCard } from "./marked-cards";
import { flag, setFlags, shareOfHp, updateElite } from "./shared";
import type { EliteRule } from "./types";

function getCheapestCard(state: CombatState): CardInstance | undefined {
  return state.hand
    .filter(isRealCard)
    .reduce<
      CardInstance | undefined
    >((best, card) => (best && getHandCardCost(state, best) <= getHandCardCost(state, card) ? best : card), undefined);
}

/** Demands an offering each turn: a card you kept, or its own blood. */
export const HUITZILOPOCHTLI_ENFORCER: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      tribute: full ? 2 : 1,
      tributes: 0,
      wound: shareOfHp(enemy, 10),
    }),
  end: (state, enemy) => {
    const card = getCheapestCard(state);
    if (!card)
      return updateElite(state, enemy, (e) => ({
        ...e,
        currentHp: Math.max(1, e.currentHp - flag(e, "wound")),
      }));
    return moveCardToExhaust(
      setFlags(state, enemy, {
        tributes: flag(enemy, "tributes") + flag(enemy, "tribute"),
      }),
      card.instanceId
    );
  },
  // The tribute of this turn already counts in the blow it announces.
  strike: (state, enemy) => ({
    hit:
      flag(enemy, "tributes") +
      (getCheapestCard(state) ? flag(enemy, "tribute") : 0),
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "tributes"),
    tribute: flag(enemy, "tribute"),
    wound: flag(enemy, "wound"),
  }),
};
