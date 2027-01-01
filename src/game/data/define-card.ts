import type { CardDefinition, CardUpgrade } from "../schemas/cards";

type NewCard = Omit<
  CardDefinition,
  "upgrade" | "upgradeBranches" | "inkedVariant" | "isStarterCard" | "inkCost"
> & {
  /** A is the stronger card, or the cheaper one. B is another card. */
  a: CardUpgrade;
  b: CardUpgrade;
};

/** None of these cards has an Ink version: their upgrades are written here. */
export function defineCard({ a, b, ...card }: NewCard): CardDefinition {
  return {
    ...card,
    inkCost: 0,
    inkedVariant: null,
    upgrade: a,
    upgradeBranches: [a, b],
    isStarterCard: false,
  };
}
