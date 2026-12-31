import { buildCardDefsMap } from "../../data";
import type { CardInstance } from "../../schemas/cards";
import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import { canPlayCard } from "../cards";
import type { RNG } from "../rng";
import { isClogCardDefinitionId } from "../status-cards";
import { setFlags } from "./shared";

const cardDefs = buildCardDefsMap();

type Mark = NonNullable<CombatState["markedCard"]>["mark"];

export const isRealCard = ({ definitionId }: CardInstance) =>
  !isClogCardDefinitionId(definitionId);

/** Marks a card the hero could play right now, if the hand holds one. */
export function markCard(
  state: CombatState,
  enemy: EnemyState,
  mark: Mark,
  rng: RNG
): CombatState {
  const cards = state.hand.filter(
    (card) => isRealCard(card) && canPlayCard(state, card.instanceId, cardDefs)
  );
  const card = cards.length > 0 ? rng.pick(cards) : undefined;
  return {
    ...setFlags(state, enemy, { marks: card ? 1 : 0 }),
    markedCard: card && {
      enemyId: enemy.instanceId,
      cardId: card.instanceId,
      mark,
    },
  };
}

export const unmarkCard = (
  state: CombatState,
  enemy: EnemyState
): CombatState => ({
  ...setFlags(state, enemy, { marks: 0 }),
  markedCard: undefined,
});
