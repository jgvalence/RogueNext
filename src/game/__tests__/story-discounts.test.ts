import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { histoireDefinitions } from "../data/histoires";
import { getCardEnergyCost } from "../engine/card-cost";
import { canPlayCardInked, playCard } from "../engine/cards";
import { endPlayerTurn, initCombat, startPlayerTurn } from "../engine/combat";
import { addTurnBonus, getInkCost } from "../engine/creature-effects";
import { applyMetaBonusesToCombat, computeMetaBonuses } from "../engine/meta";
import { createRNG } from "../engine/rng";
import {
  getStoryDiscount,
  grantStoryDiscounts,
} from "../engine/story-discounts";
import type { CombatState } from "../schemas/combat-state";

const cardDefs = buildCardDefsMap();
const card = (instanceId: string, definitionId: string) => ({
  instanceId,
  definitionId,
  upgraded: false,
});
const rng = () => createRNG("stories");

/** A fight that starts with these stories restored. */
function fight(stories: string[], hand: string[], extra = {}): CombatState {
  const base = makeTestCombat({
    hand: hand.map((id, i) => card(`h${i}`, id)),
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
    ...extra,
  });
  const [enemy] = base.enemies;
  return applyMetaBonusesToCombat(
    {
      ...base,
      enemies: [{ ...enemy!, instanceId: "e0", currentHp: 500, maxHp: 500 }],
      player: { ...base.player, energyCurrent: 9, inkCurrent: 3, inkMax: 5 },
    },
    computeMetaBonuses(stories)
  );
}
const play = (state: CombatState, id: string, inked = false) =>
  playCard(state, id, "e0", inked, cardDefs, rng());

const costly = histoireDefinitions.find(
  (story) => story.id === "chant_de_quetzalcoatl"
)!;

describe("the first costly card of a fight", () => {
  const costOf = (state: CombatState, id: string) => {
    const def = cardDefs.get(id)!;
    return getCardEnergyCost(state, def, def.energyCost, "x");
  };

  it("costs 1 less, and only the first one", () => {
    const start = fight([costly.id], ["mythic_blow", "mythic_blow"]);
    expect(costOf(start, "mythic_blow")).toBe(2);
    const next = play(start, "h0");
    expect(next.player.energyCurrent).toBe(start.player.energyCurrent - 2);
    expect(costOf(next, "mythic_blow")).toBe(3);
    expect(play(next, "h1").player.energyCurrent).toBe(
      next.player.energyCurrent - 3
    );
  });

  it("waits for a card costing 3 or more, even on a later turn", () => {
    const start = fight([costly.id], ["strike", "mythic_blow"]);
    const cheap = play(start, "h0");
    expect(cheap.player.energyCurrent).toBe(
      start.player.energyCurrent - cardDefs.get("strike")!.energyCost
    );
    const later = startPlayerTurn(endPlayerTurn(cheap), rng());
    expect(costOf(later, "mythic_blow")).toBe(2);
  });

  it("reads the price the fight has already lowered", () => {
    const upgraded = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        ...card(`u${i}`, "strike"),
        upgraded: true,
      }));
    const at = (n: number) =>
      costOf(fight([costly.id], [], { hand: upgraded(n) }), "great_work");
    expect(at(1)).toBe(3); // 5, 4 with one upgraded card, then the story
    expect(at(2)).toBe(2);
    expect(at(3)).toBe(2); // 2 already: not a costly card any more
  });
});

describe("the first inked card of a fight", () => {
  it("costs 1 Ink less, and only the first one", () => {
    const id = "cleave";
    const printed = cardDefs.get(id)!.inkedVariant!.inkMarkCost;
    const start = fight(["taliesin"], [id, id]);
    const next = play(start, "h0", true);
    const paid = (before: CombatState, after: CombatState) =>
      (after.analyticsInkSpent ?? 0) - (before.analyticsInkSpent ?? 0);
    expect(paid(start, next)).toBe(printed - 1);
    expect(getInkCost(next, printed)).toBe(printed);
  });

  it("opens an inked card that was out of reach, and stays unspent without Ink", () => {
    const id = "cleave";
    const printed = cardDefs.get(id)!.inkedVariant!.inkMarkCost;
    const poor = (stories: string[]) => {
      const state = fight(stories, [id]);
      return {
        ...state,
        player: { ...state.player, inkCurrent: printed - 1 },
      };
    };
    expect(canPlayCardInked(poor([]), "h0", cardDefs)).toBe(false);
    expect(canPlayCardInked(poor(["taliesin"]), "h0", cardDefs)).toBe(true);
    const plain = play(poor(["taliesin"]), "h0");
    expect(getStoryDiscount(plain, "FIRST_INK_DISCOUNT")).toBe(1);
  });

  it("adds up with the discount of a card, and never goes below 0", () => {
    const state = addTurnBonus(fight(["taliesin"], []), "NEXT_INK_DISCOUNT", 1);
    expect(getInkCost(state, 3)).toBe(1);
    expect(getInkCost(state, 1)).toBe(0);
    expect(getInkCost(state, 0)).toBe(0);
  });
});

describe("recycled stories", () => {
  it("give +1 max Ink, and allies +6 HP", () => {
    expect(computeMetaBonuses(["necronomicon_fragment"])).toMatchObject({
      extraInkMax: 1,
      extraHp: 0,
    });
    const allies = buildAllyDefsMap();
    const ally = [...allies.values()][0]!;
    const start = (stories: string[]) =>
      initCombat(
        makeTestRunState({
          allyIds: [ally.id],
          metaBonuses: computeMetaBonuses(["epopee_de_soundiata", ...stories]),
        }),
        ["ink_slime"],
        buildEnemyDefsMap(),
        allies,
        cardDefs,
        rng()
      ).allies[0]!;
    expect(start([]).maxHp).toBe(ally.maxHp);
    expect(start(["rites_de_passage"])).toMatchObject({
      maxHp: ally.maxHp + 6,
      currentHp: ally.maxHp + 6,
    });
  });

  it("add nothing to a fight saved before them", () => {
    const old = makeTestCombat();
    expect(
      grantStoryDiscounts(old, { firstInkDiscount: 0, costlyCardDiscount: 0 })
    ).toBe(old);
    expect(getInkCost(old, 2)).toBe(2);
  });
});
