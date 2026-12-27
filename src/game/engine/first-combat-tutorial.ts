import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { InkPowerType } from "../schemas/enums";
import { GAME_CONSTANTS } from "../constants";
import { canPlayCard } from "./cards";

export const PRACTICE_COMBAT_INK = 3;

/** The guided first fight: five gestures, in the order the player makes them. */
export const FIRST_COMBAT_TUTORIAL_STEPS = [
  "attack",
  "defend",
  "inkPowers",
  "inkedCard",
  "endTurn",
] as const;
export type FirstCombatTutorialStep =
  (typeof FIRST_COMBAT_TUTORIAL_STEPS)[number];
export type FirstCombatTutorialCardStep = Exclude<
  FirstCombatTutorialStep,
  "inkPowers" | "endTurn"
>;
/** The gesture asked for now, with the card it needs if any. */
export interface FirstCombatTutorial {
  step: FirstCombatTutorialStep;
  card: CardInstance | null;
}

const givesBlock = (def: CardDefinition) =>
  def.effects.some((effect) => effect.type === "BLOCK");

/** Which card each gesture needs. No card fits two of them. */
const FITS_STEP: Record<
  FirstCombatTutorialCardStep,
  (def: CardDefinition) => boolean
> = {
  attack: (def) =>
    def.type === "ATTACK" &&
    def.targeting === "SINGLE_ENEMY" &&
    !def.inkedVariant,
  defend: (def) =>
    def.targeting === "SELF" && !def.inkedVariant && givesBlock(def),
  // Nothing to aim at, and nothing that could end the fight before the guide.
  inkedCard: (def) =>
    def.type !== "ATTACK" &&
    ["SELF", "ALL_ENEMIES", "ALL_ALLIES"].includes(
      def.inkedVariant?.targeting ?? def.targeting
    ) &&
    Boolean(def.inkedVariant),
};
const CARD_STEPS = Object.keys(FITS_STEP) as FirstCombatTutorialCardStep[];

/** Every hero starts with these two, and their text is the shortest to read. */
const PLAIN_CARD_IDS = new Set(["strike", "defend"]);

export function ensureTutorialInk(
  combat: CombatState,
  minimum: number
): CombatState {
  const inkCurrent = Math.min(
    combat.player.inkMax,
    Math.max(combat.player.inkCurrent, Math.floor(minimum))
  );
  if (inkCurrent === combat.player.inkCurrent) return combat;
  return { ...combat, player: { ...combat.player, inkCurrent } };
}

function hasInkedVariant(
  card: CardInstance,
  cardDefs: Map<string, CardDefinition>
): boolean {
  return Boolean(cardDefs.get(card.definitionId)?.inkedVariant);
}

function findFirstInkedCardIndex(
  pile: CardInstance[],
  cardDefs: Map<string, CardDefinition>
): number {
  return pile.findIndex((card) => hasInkedVariant(card, cardDefs));
}

export function getFirstInkedCardInHand(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>
): CardInstance | null {
  return combat.hand.find((card) => hasInkedVariant(card, cardDefs)) ?? null;
}

export function getInkedCardTotalInkCost(
  card: CardInstance,
  cardDefs: Map<string, CardDefinition>
): number {
  const definition = cardDefs.get(card.definitionId);
  if (!definition?.inkedVariant) return 0;
  return definition.inkCost + definition.inkedVariant.inkMarkCost;
}

function isStepDone(
  step: FirstCombatTutorialStep,
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>
): boolean {
  const hasPlayed = (fits: (def: CardDefinition) => boolean) =>
    Object.keys(combat.analyticsCardPlays ?? {}).some((id) => {
      const def = cardDefs.get(id);
      return def !== undefined && fits(def);
    });
  switch (step) {
    case "attack":
      return hasPlayed((def) => def.type === "ATTACK");
    case "defend":
      return hasPlayed(givesBlock);
    case "inkPowers":
      return (
        combat.inkPowerUsedThisTurn ||
        Object.values(combat.analyticsInkPowerUses ?? {}).some(
          (count) => count > 0
        )
      );
    case "inkedCard":
      return (combat.analyticsInkedCardsPlayed ?? 0) > 0;
    case "endTurn":
      return combat.turnNumber > 1;
  }
}

function findStepCard(
  cards: CardInstance[],
  step: FirstCombatTutorialCardStep,
  cardDefs: Map<string, CardDefinition>
): CardInstance | null {
  const candidates = cards.filter((card) => {
    const def = cardDefs.get(card.definitionId);
    return def !== undefined && FITS_STEP[step](def);
  });
  return (
    candidates.find(
      (card) => PLAIN_CARD_IDS.has(card.definitionId) && !card.upgraded
    ) ??
    candidates[0] ??
    null
  );
}

/**
 * The gesture to ask for now, with the card it needs. It is read from the saved
 * fight, so that a reload resumes at the right place, fights saved with an older
 * guide included. A gesture the player cannot make is skipped; null means that
 * the guide has nothing left to teach.
 */
export function getFirstCombatTutorialStep(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>,
  inkPower: InkPowerType | null
): FirstCombatTutorial | null {
  if (isStepDone("endTurn", combat, cardDefs)) return null;
  for (const step of FIRST_COMBAT_TUTORIAL_STEPS) {
    if (isStepDone(step, combat, cardDefs)) continue;
    if (step === "endTurn") return { step, card: null };
    if (step === "inkPowers") {
      if (
        inkPower &&
        GAME_CONSTANTS.INK_POWER_COSTS[inkPower] <= combat.player.inkMax
      )
        return { step, card: null };
      continue;
    }
    const card = findStepCard(combat.hand, step, cardDefs);
    if (
      card &&
      canPlayCard(combat, card.instanceId, cardDefs) &&
      getInkedCardTotalInkCost(card, cardDefs) <= combat.player.inkMax
    )
      return { step, card };
  }
  return null;
}

/** Swaps cards with the draw or discard pile until each gesture has its card. */
export function dealFirstCombatTutorialCards(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>
): CombatState {
  const hand = [...combat.hand];
  const piles = {
    drawPile: [...combat.drawPile],
    discardPile: [...combat.discardPile],
  };
  const needed = CARD_STEPS.filter(
    (step) => !isStepDone(step, combat, cardDefs)
  );
  // First keep what the hand offers, so that no swap takes it away.
  const kept = new Set<string>();
  const missing = needed.filter((step) => {
    const card = findStepCard(hand, step, cardDefs);
    if (card) kept.add(card.instanceId);
    return !card;
  });
  let changed = false;
  for (const step of missing) {
    for (const pile of [piles.drawPile, piles.discardPile]) {
      const card = findStepCard(pile, step, cardDefs);
      if (!card) continue;
      const from = pile.indexOf(card);
      const to = hand.findIndex((other) => !kept.has(other.instanceId));
      if (to < 0) {
        hand.push(card);
        pile.splice(from, 1);
      } else {
        pile[from] = hand[to]!;
        hand[to] = card;
      }
      kept.add(card.instanceId);
      changed = true;
      break;
    }
  }
  return changed ? { ...combat, hand, ...piles } : combat;
}

/** What the next gesture requires: its card in hand, and the Ink to pay for it. */
export function prepareFirstCombatTutorial(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>,
  inkPower: InkPowerType | null
): CombatState {
  const dealt = dealFirstCombatTutorialCards(combat, cardDefs);
  const current = getFirstCombatTutorialStep(dealt, cardDefs, inkPower);
  if (current?.step === "inkPowers" && inkPower)
    return ensureTutorialInk(dealt, GAME_CONSTANTS.INK_POWER_COSTS[inkPower]);
  if (current?.step === "inkedCard" && current.card)
    return ensureTutorialInk(
      dealt,
      getInkedCardTotalInkCost(current.card, cardDefs)
    );
  return dealt;
}

export function ensureFirstCombatTutorialInkedCardInHand(
  combat: CombatState,
  cardDefs: Map<string, CardDefinition>
): CombatState {
  if (getFirstInkedCardInHand(combat, cardDefs)) {
    return combat;
  }

  const drawPileIndex = findFirstInkedCardIndex(combat.drawPile, cardDefs);
  if (drawPileIndex >= 0) {
    const inkedCard = combat.drawPile[drawPileIndex]!;
    const replaceHandIndex = Math.max(
      0,
      combat.hand.findIndex((card) => !hasInkedVariant(card, cardDefs))
    );

    if (combat.hand.length === 0) {
      return {
        ...combat,
        hand: [inkedCard],
        drawPile: combat.drawPile.filter((_, index) => index !== drawPileIndex),
      };
    }

    const displacedCard = combat.hand[replaceHandIndex]!;
    const nextHand = [...combat.hand];
    nextHand[replaceHandIndex] = inkedCard;
    const nextDrawPile = [...combat.drawPile];
    nextDrawPile[drawPileIndex] = displacedCard;

    return {
      ...combat,
      hand: nextHand,
      drawPile: nextDrawPile,
    };
  }

  const discardPileIndex = findFirstInkedCardIndex(
    combat.discardPile,
    cardDefs
  );
  if (discardPileIndex >= 0) {
    const inkedCard = combat.discardPile[discardPileIndex]!;
    const nextDiscardPile = combat.discardPile.filter(
      (_, index) => index !== discardPileIndex
    );

    if (combat.hand.length === 0) {
      return {
        ...combat,
        hand: [inkedCard],
        discardPile: nextDiscardPile,
      };
    }

    const replaceHandIndex = Math.max(
      0,
      combat.hand.findIndex((card) => !hasInkedVariant(card, cardDefs))
    );
    const displacedCard = combat.hand[replaceHandIndex]!;
    const nextHand = [...combat.hand];
    nextHand[replaceHandIndex] = inkedCard;

    return {
      ...combat,
      hand: nextHand,
      discardPile: [...nextDiscardPile, displacedCard],
    };
  }

  return combat;
}
