import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildCardDefsMap } from "../data";
import { relicDefinitions } from "../data/relics";
import { getCardEnergyCost } from "../engine/card-cost";
import { canPlayCard, playCard } from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import { moveFromDiscardToHand } from "../engine/deck";
import { ENERGY_RELIC_IDS, getEnergyPerTurn } from "../engine/energy-per-turn";
import { applyRelicsOnCombatStart } from "../engine/relics";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const cardDefs = buildCardDefsMap();
const costOf = (state: CombatState, id: string) => {
  const def = cardDefs.get(id)!;
  return getCardEnergyCost(state, def, def.energyCost);
};
const card = (instanceId: string, definitionId: string) => ({
  instanceId,
  definitionId,
  upgraded: false,
});
const empty = { hand: [], drawPile: [], discardPile: [], exhaustPile: [] };

describe("a card whose price goes down", () => {
  const withDots = (...dots: [number, number][]) => {
    const [enemy] = makeTestCombat().enemies;
    return makeTestCombat({
      ...empty,
      enemies: dots.map(([poison, bleed], i) => ({
        ...enemy!,
        instanceId: `e${i}`,
        currentHp: 100,
        maxHp: 100,
        buffs: [
          { type: "POISON" as const, stacks: poison },
          { type: "BLEED" as const, stacks: bleed, duration: 3 },
        ],
      })),
    });
  };

  it("counts the Poison and Bleed of the most affected enemy only", () => {
    expect(costOf(withDots([4, 3]), "invocation_ancestrale")).toBe(4);
    expect(costOf(withDots([5, 3]), "invocation_ancestrale")).toBe(3);
    expect(costOf(withDots([8, 0], [8, 8]), "invocation_ancestrale")).toBe(2);
  });

  it("never costs less than 1", () => {
    expect(costOf(withDots([90, 9]), "invocation_ancestrale")).toBe(1);
  });

  it("is paid at that price, and out of reach before", () => {
    const player = { ...makeTestCombat().player, energyCurrent: 3 };
    const hand = [card("h", "invocation_ancestrale")];
    const early = { ...withDots([4, 3]), player, hand };
    const late = { ...withDots([8, 8]), player, hand };
    expect(canPlayCard(early, "h", cardDefs)).toBe(false);
    expect(canPlayCard(late, "h", cardDefs)).toBe(true);
    const played = playCard(late, "h", "e0", false, cardDefs, createRNG("p"));
    expect(played.player.energyCurrent).toBe(1);
    expect(played.enemies[0]!.currentHp).toBe(20);
  });

  it("counts the cards archived this turn, then their return", () => {
    const rng = createRNG("archive");
    const start = makeTestCombat({
      ...empty,
      player: { ...makeTestCombat().player, energyCurrent: 5, drawCount: 0 },
      hand: [card("m", "marque_page"), card("s", "strike")],
      drawPile: [card("d", "defend"), card("d2", "defend")],
    });
    expect(costOf(start, "necronomicon_page")).toBe(4);
    const archived = playCard(start, "m", null, false, cardDefs, rng);
    expect(costOf(archived, "necronomicon_page")).toBe(3);
    const next = startPlayerTurn(endPlayerTurn(archived), rng);
    expect(costOf(next, "necronomicon_page")).toBe(3);
    const later = startPlayerTurn(endPlayerTurn(next), rng);
    expect(costOf(later, "necronomicon_page")).toBe(4);
  });

  it("counts a card taken back from the discard", () => {
    const state = makeTestCombat({
      ...empty,
      discardPile: [card("x", "strike")],
    });
    expect(costOf(moveFromDiscardToHand(state, "x"), "necronomicon_page")).toBe(
      3
    );
  });
});

describe("energy per turn", () => {
  it("lists every relic that gives 1 Energy each turn, and only those", () => {
    const energyByTurn = (relicIds: string[], unspent: number) => {
      const base = makeTestCombat({ ...empty });
      let state = applyRelicsOnCombatStart(
        { ...base, player: { ...base.player, currentHp: 60, maxHp: 80 } },
        relicIds,
        createRNG("relic")
      );
      return [2, 3].map(() => {
        const player = { ...state.player, energyCurrent: unspent };
        state = startPlayerTurn(
          endPlayerTurn({ ...state, player }, relicIds),
          createRNG("relic"),
          relicIds
        );
        return state.player.energyCurrent;
      });
    };
    // Whatever is left of the last turn, and on every turn.
    const giving = relicDefinitions
      .map(({ id }) => id)
      .filter((id) =>
        [0, 1].every((unspent) => {
          const usual = energyByTurn([], unspent);
          return energyByTurn([id], unspent).every((n, i) => n > usual[i]!);
        })
      );
    expect(giving.sort()).toEqual([...ENERGY_RELIC_IDS].sort());
    expect(getEnergyPerTurn({ relicIds: [] })).toBe(3);
    expect(
      getEnergyPerTurn({ relicIds: ["solar_disc", "ancient_quill"] })
    ).toBe(4);
  });
});

describe("card choices", () => {
  it("never offer two cards that 3 Energy cannot pay", () => {
    const pool = ["mjolnir_echo", "invocation_ancestrale", "heavy_strike"]
      .map((id) => cardDefs.get(id)!)
      .flatMap((def) =>
        ["a", "b", "c"].map((copy) => ({
          ...def,
          id: `${def.id}_${copy}`,
          characterId: undefined,
        }))
      );
    let withOne = 0;
    for (let i = 0; i < 60; i += 1) {
      const { cardChoices } = generateCombatRewards(
        2,
        i % 8,
        false,
        false,
        1,
        pool,
        createRNG(`costly-${i}`),
        "VIKING"
      );
      const costly = cardChoices.filter((def) => def.energyCost >= 4).length;
      expect(costly).toBeLessThanOrEqual(1);
      expect(cardChoices).toHaveLength(3);
      withOne += costly;
    }
    expect(withOne).toBeGreaterThan(20);
  });
});
