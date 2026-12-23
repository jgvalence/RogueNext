import { describe, expect, it } from "vitest";
import { allCardDefinitions, buildCardDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { createRNG } from "../engine/rng";
import type { CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";

const cardDefs = buildCardDefsMap();

function hold(hand: CardInstance[]): CombatState {
  const base = makeTestCombat();
  return {
    ...base,
    player: {
      ...base.player,
      energyCurrent: 3,
      inkCurrent: 6,
      inkMax: 6,
      inkPerCardChance: 0,
    },
    enemies: [{ ...base.enemies[0]!, currentHp: 1e6, maxHp: 1e6 }],
    hand,
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
  };
}

/** Cards played before nothing in hand can be played any more. */
function playEverything(hand: CardInstance[], limit = 60): number {
  let state = hold(hand);
  const rng = createRNG("copies");
  for (let plays = 0; plays < limit; plays += 1) {
    let next = state;
    for (const inked of [true, false])
      for (const card of state.hand)
        if (next === state)
          next = playCard(
            state,
            card.instanceId,
            state.enemies[0]!.instanceId,
            inked,
            cardDefs,
            rng
          );
    if (next === state) return plays;
    state = next;
  }
  return limit;
}

const pair = (
  definitionId: string,
  upgradeBranch?: "A" | "B"
): CardInstance[] =>
  ["one", "two", "three"].map((instanceId) => ({
    instanceId,
    definitionId,
    upgraded: Boolean(upgradeBranch),
    ...(upgradeBranch ? { upgradeBranch } : {}),
  }));

describe("copies", () => {
  it("are never upgraded, wherever they go", () => {
    for (const card of allCardDefinitions) {
      if (!card.effects.some((e) => e.copySourceCard)) continue;
      for (const branch of ["A", "B"] as const) {
        const next = playCard(
          hold(pair(card.id, branch).slice(0, 1)),
          "one",
          makeTestCombat().enemies[0]!.instanceId,
          false,
          cardDefs,
          createRNG("copy")
        );
        const copies = [...next.drawPile, ...next.discardPile, ...next.hand];
        expect(copies.length, card.id).toBeGreaterThan(0);
        for (const copy of copies) expect(copy.upgraded, card.id).toBe(false);
      }
    }
  });

  it("never let three of the same copying card play forever", () => {
    const copying = allCardDefinitions.filter((card) =>
      /copySourceCard|COPY_LAST_CARD_TO_HAND/.test(
        JSON.stringify([
          card.effects,
          card.inkedVariant?.effects,
          card.inkedVariant?.upgradedEffects,
        ])
      )
    );
    expect(copying.length).toBeGreaterThan(3);
    for (const card of copying)
      for (const branch of [undefined, "A", "B"] as const)
        expect(
          playEverything(pair(card.id, branch)),
          `${card.id} ${branch ?? ""}`
        ).toBeLessThan(60);
  });
});
