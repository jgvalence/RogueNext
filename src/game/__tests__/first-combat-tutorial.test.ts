import { describe, expect, it } from "vitest";
import type { CardInstance } from "@/game/schemas/cards";
import type { CombatState } from "@/game/schemas/combat-state";
import { buildCardDefsMap } from "@/game/data";
import { characterDefinitions } from "@/game/data/characters";
import { starterCardDefinitions } from "@/game/data/starter-deck";
import {
  dealFirstCombatTutorialCards,
  ensureFirstCombatTutorialInkedCardInHand,
  getFirstCombatTutorialStep,
  getFirstInkedCardInHand,
  getInkedCardTotalInkCost,
  prepareFirstCombatTutorial,
} from "@/game/engine/first-combat-tutorial";

function makeCard(instanceId: string, definitionId: string): CardInstance {
  return {
    instanceId,
    definitionId,
    upgraded: false,
  };
}

function makeCombatState(
  hand: CardInstance[],
  drawPile: CardInstance[],
  discardPile: CardInstance[] = []
): CombatState {
  return {
    floor: 1,
    difficultyLevel: 0,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: {
      currentHp: 60,
      maxHp: 60,
      block: 0,
      energyCurrent: 3,
      energyMax: 3,
      inkCurrent: 0,
      inkMax: 5,
      inkPerCardChance: 0,
      inkPerCardValue: 1,
      regenPerTurn: 0,
      firstHitDamageReductionPercent: 0,
      drawCount: 4,
      speed: 0,
      strength: 0,
      focus: 0,
      buffs: [],
    },
    allies: [],
    enemies: [],
    drawPile,
    hand,
    discardPile,
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    firstHitReductionUsed: false,
    playerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    nextPlayerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    relicFlags: {},
    relicCounters: {},
    relicModifiers: {
      playerVulnerableDamageMultiplier: 1.5,
      enemyVulnerableDamageMultiplier: 1.5,
      playerPoisonDamageMultiplier: 1,
      enemyPoisonDamageMultiplier: 1,
      playerBleedDamageMultiplier: 1,
      enemyBleedDamageMultiplier: 1,
    },
  };
}

describe("first combat tutorial helpers", () => {
  const cardDefs = new Map(
    starterCardDefinitions.map((definition) => [definition.id, definition])
  );

  it("forces an inked starter card into the opening hand when missing", () => {
    const combat = makeCombatState(
      [
        makeCard("hand-strike-1", "strike"),
        makeCard("hand-strike-2", "strike"),
        makeCard("hand-defend-1", "defend"),
        makeCard("hand-ink-surge", "ink_surge"),
      ],
      [
        makeCard("draw-parchemin", "parchemin_de_soin"),
        makeCard("draw-strike-3", "strike"),
      ]
    );

    const nextCombat = ensureFirstCombatTutorialInkedCardInHand(
      combat,
      cardDefs
    );

    expect(getFirstInkedCardInHand(nextCombat, cardDefs)?.definitionId).toBe(
      "parchemin_de_soin"
    );
    expect(nextCombat.hand).toHaveLength(combat.hand.length);
    expect(nextCombat.drawPile).toHaveLength(combat.drawPile.length);
    expect(
      [...nextCombat.hand, ...nextCombat.drawPile]
        .map((card) => card.instanceId)
        .sort()
    ).toEqual(
      [...combat.hand, ...combat.drawPile].map((card) => card.instanceId).sort()
    );
  });

  it("does not mutate combat if an inked card is already in hand", () => {
    const combat = makeCombatState(
      [
        makeCard("hand-strike-1", "strike"),
        makeCard("hand-parchemin", "parchemin_de_soin"),
      ],
      [makeCard("draw-strike-2", "strike")]
    );

    const nextCombat = ensureFirstCombatTutorialInkedCardInHand(
      combat,
      cardDefs
    );

    expect(nextCombat).toBe(combat);
  });

  it("computes the total ink cost of an inked starter card", () => {
    const totalInkCost = getInkedCardTotalInkCost(
      makeCard("hand-parchemin", "parchemin_de_soin"),
      cardDefs
    );

    expect(totalInkCost).toBe(2);
  });
});

describe("the five gestures of the first fight", () => {
  const cardDefs = buildCardDefsMap();
  const hand = [
    makeCard("d", "defend"),
    makeCard("s", "strike"),
    makeCard("p", "parchemin_de_soin"),
    makeCard("s2", "strike"),
  ];
  const stepOf = (overrides: Partial<CombatState> = {}) =>
    getFirstCombatTutorialStep(
      { ...makeCombatState(hand, []), ...overrides },
      cardDefs,
      "CALLIGRAPHIE"
    );

  it("asks for an attack first, with the card to play", () => {
    expect(stepOf()).toEqual({ step: "attack", card: hand[1] });
  });

  it("follows what the fight remembers, in the same order", () => {
    const facts: Partial<CombatState> = {};
    const next = (more: Partial<CombatState>) =>
      stepOf(Object.assign(facts, more))?.step;
    expect(next({ analyticsCardPlays: { strike: 1 } })).toBe("defend");
    expect(next({ analyticsCardPlays: { strike: 1, defend: 1 } })).toBe(
      "inkPowers"
    );
    expect(next({ analyticsInkPowerUses: { CALLIGRAPHIE: 1 } })).toBe(
      "inkedCard"
    );
    expect(next({ analyticsInkedCardsPlayed: 1 })).toBe("endTurn");
    expect(next({ turnNumber: 2 })).toBeUndefined();
  });

  it("resumes a fight saved during the older guide", () => {
    // It taught the power and the inked card, but never an attack.
    const older = { inkPowerUsedThisTurn: true, analyticsInkedCardsPlayed: 1 };
    expect(stepOf(older)?.step).toBe("attack");
    expect(
      stepOf({ ...older, analyticsCardPlays: { strike: 1, defend: 1 } })?.step
    ).toBe("endTurn");
  });

  it("skips a gesture the player cannot make", () => {
    const { player } = makeCombatState(hand, []);
    const tired = { player: { ...player, energyCurrent: 0 } };
    expect(stepOf(tired)?.step).toBe("inkPowers");
    expect(stepOf({ ...tired, inkPowerUsedThisTurn: true })?.step).toBe(
      "endTurn"
    );
    expect(stepOf({ player: { ...player, inkMax: 1 }, hand: [] })?.step).toBe(
      "endTurn"
    );
  });

  it.each(characterDefinitions.map((hero) => [hero.id, hero.starterDeckIds]))(
    "gives %s the three cards it needs, whatever the draw",
    (_id, deckIds) => {
      const deck = deckIds.map((id, index) => makeCard(`${index}`, id));
      for (let shift = 0; shift < deck.length; shift++) {
        const pile = [...deck.slice(shift), ...deck.slice(0, shift)];
        const combat = makeCombatState(pile.slice(0, 5), pile.slice(5));
        const dealt = dealFirstCombatTutorialCards(combat, cardDefs);
        const ids = [...dealt.hand, ...dealt.drawPile, ...dealt.discardPile];
        expect(new Set(ids)).toEqual(new Set(deck));
        expect(ids).toHaveLength(deck.length);
        expect(dealt.hand).toHaveLength(5);
        const played = (analyticsCardPlays: Record<string, number>) =>
          getFirstCombatTutorialStep(
            {
              ...dealt,
              analyticsCardPlays,
              inkPowerUsedThisTurn: "defend" in analyticsCardPlays,
            },
            cardDefs,
            null
          );
        // Any plain attack will do: the guide names the one in hand.
        const attack = played({})!;
        expect(attack.step).toBe("attack");
        expect(cardDefs.get(attack.card!.definitionId)).toMatchObject({
          type: "ATTACK",
          targeting: "SINGLE_ENEMY",
        });
        expect(played({ strike: 1 })?.card?.definitionId).toBe("defend");
        expect(played({ strike: 1, defend: 1 })?.step).toBe("inkedCard");
        // Nothing left to swap: the player's hand no longer changes.
        expect(dealFirstCombatTutorialCards(dealt, cardDefs)).toBe(dealt);
      }
    }
  );

  it("lends just the Ink that the gesture costs", () => {
    const at = (facts: Partial<CombatState>) =>
      prepareFirstCombatTutorial(
        { ...makeCombatState(hand, []), ...facts },
        cardDefs,
        "CALLIGRAPHIE"
      ).player.inkCurrent;
    const plays = { analyticsCardPlays: { strike: 1, defend: 1 } };
    expect(at({})).toBe(0);
    expect(at(plays)).toBe(3);
    expect(at({ ...plays, inkPowerUsedThisTurn: true })).toBe(2);
    expect(
      at({
        ...plays,
        inkPowerUsedThisTurn: true,
        analyticsInkedCardsPlayed: 1,
      })
    ).toBe(0);
  });
});
