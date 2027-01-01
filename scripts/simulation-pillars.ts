import type { CardDefinition, CardInstance } from "../src/game/schemas/cards";
import {
  countServants,
  findPillars,
  isPillarCard,
  servesPillar,
} from "../src/game/engine/pillar-offers";

/*
 * How much more a card is worth to a player who builds the deck around another,
 * on the scale of `measureCard`: a Strike is 8, a good card 17, the best 25 and
 * more. A card that serves the deck goes from average to good, and a first
 * pillar is taken over a good card: that is what makes a player want a build.
 */
const FIRST_PILLAR = 18;
const SECOND_PILLAR = 9;
const SERVANT = 9;
const MOST_PILLARS = 2;
/** With this many cards that serve it, one more is a card like any other. */
const FULL = 8;

export function getPillarWish(
  card: CardDefinition,
  deck: readonly CardInstance[],
  cardDefs: ReadonlyMap<string, CardDefinition>
): number {
  const pillars = findPillars(deck);
  const serves =
    pillars.some((pillarId) => servesPillar(pillarId, card)) &&
    countServants(deck, cardDefs) < FULL;
  const isNewPillar =
    isPillarCard(card.id) &&
    !pillars.includes(card.id) &&
    pillars.length < MOST_PILLARS;
  return (
    (serves ? SERVANT : 0) +
    (isNewPillar ? (pillars.length === 0 ? FIRST_PILLAR : SECOND_PILLAR) : 0)
  );
}
