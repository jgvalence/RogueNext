import { describe, expect, it } from "vitest";
import { allCardDefinitions, buildCardDefsMap } from "../data";
import { takesCardBack } from "../engine/card-upgrades";
import { playCard } from "../engine/cards";
import { createRNG } from "../engine/rng";
import type { CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";

const cardDefs = buildCardDefsMap();
const versions = allCardDefinitions
  .filter((def) => def.type !== "STATUS" && def.type !== "CURSE")
  .flatMap((def) =>
    ([undefined, "A", "B"] as const).map((upgradeBranch) => ({
      definitionId: def.id,
      upgraded: Boolean(upgradeBranch),
      ...(upgradeBranch ? { upgradeBranch } : {}),
    }))
  )
  .filter((card) =>
    takesCardBack({ ...card, instanceId: "x" }, cardDefs.get(card.definitionId))
  );

function play(card: CardInstance, discardPile: CardInstance[]): CombatState {
  const base = makeTestCombat();
  const state: CombatState = {
    ...base,
    player: {
      ...base.player,
      energyCurrent: 9,
      inkCurrent: 6,
      inkMax: 6,
      inkPerCardChance: 0,
    },
    enemies: [{ ...base.enemies[0]!, currentHp: 1e6, maxHp: 1e6 }],
    hand: [card],
    // Enough cards for the versions that also draw: no reshuffle here.
    drawPile: Array.from({ length: 9 }, (_, i) => ({
      instanceId: `draw-${i}`,
      definitionId: "defend",
      upgraded: false,
    })),
    discardPile,
    exhaustPile: [],
  };
  const next = playCard(
    state,
    card.instanceId,
    state.enemies[0]!.instanceId,
    false,
    cardDefs,
    createRNG("take-back")
  );
  expect(next, card.definitionId).not.toBe(state);
  return next;
}

/** Every card taking one back, in the versions that do it without Ink. */
const free = versions.filter((card) => {
  const strike = { instanceId: "s", definitionId: "strike", upgraded: false };
  const next = play({ ...card, instanceId: "played" }, [strike]);
  return next.hand.some((c) => c.instanceId === "s");
});

describe("cards taking a card back from the discard", () => {
  it("exist, and still take an ordinary card back", () => {
    expect(free.length).toBeGreaterThan(20);
  });

  it("never take back a card with the same effect", () => {
    for (const card of free) {
      const twins = ["one", "two"].map((instanceId) => ({
        ...card,
        instanceId,
      }));
      const { hand } = play({ ...card, instanceId: "played" }, twins);
      expect(
        hand.filter((c) => c.instanceId === "one" || c.instanceId === "two"),
        `${card.definitionId} ${card.upgradeBranch ?? ""}`
      ).toEqual([]);
    }
  });
});
