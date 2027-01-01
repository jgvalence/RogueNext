import type {
  CardDefinition,
  CardUpgrade,
  InkedVariant,
} from "../schemas/cards";

type NewCard = Omit<
  CardDefinition,
  "upgrade" | "upgradeBranches" | "inkedVariant" | "isStarterCard" | "inkCost"
> & {
  /** What the card does when written in Ink, if it can be. */
  inked?: InkedVariant;
  /** A is the stronger card, or the cheaper one. B is another card. */
  a: CardUpgrade;
  b: CardUpgrade;
};

/** A card whose upgrades are written one by one instead of derived. */
export function defineCard({ a, b, inked, ...card }: NewCard): CardDefinition {
  return {
    ...card,
    inkCost: 0,
    inkedVariant: inked ?? null,
    upgrade: a,
    upgradeBranches: [a, b],
    isStarterCard: false,
  };
}
