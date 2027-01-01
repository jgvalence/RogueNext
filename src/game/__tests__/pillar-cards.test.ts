import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { allyDefinitions, buildCardDefsMap } from "../data";
import { pillarCardDefinitions } from "../data/pillar-cards";
import { playCard } from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import { resolveEffect } from "../engine/effects";
import { applyInkPower } from "../engine/ink";
import { executeAlliesTurn } from "../engine/enemies";
import { countRealmsPlayed } from "../engine/pillar-effects";
import { advanceRefrain } from "../engine/rhythm";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";
import type { AllyState, BuffInstance } from "../schemas/entities";

const cardDefs = buildCardDefsMap();
const allyDefs = new Map(allyDefinitions.map((def) => [def.id, def]));
const rng = () => createRNG("pillar-cards");

interface SceneOptions {
  player?: Partial<CombatState["player"]>;
  /** Buffs of the first enemy, then of the second one. */
  buffs?: BuffInstance[][];
  draw?: string[];
  discard?: string[];
  exhaust?: string[];
  branch?: "A" | "B";
  allies?: AllyState[];
}
const pile = (prefix: string, ids: string[], branch?: "A" | "B") =>
  ids.map((definitionId, i) => ({
    instanceId: `${prefix}${i}`,
    definitionId,
    upgraded: branch !== undefined && i === 0,
    upgradeBranch: branch,
  }));
function scene(
  hand: string[],
  {
    player = {},
    buffs = [],
    draw = [],
    discard = [],
    exhaust = [],
    branch,
    allies = [],
  }: SceneOptions = {}
): CombatState {
  const base = makeTestCombat();
  return makeTestCombat({
    player: {
      ...base.player,
      currentHp: 50,
      maxHp: 80,
      block: 0,
      inkCurrent: 0,
      inkMax: 9,
      inkPerCardChance: 0,
      energyCurrent: 10,
      energyMax: 3,
      drawCount: 0,
      ...player,
    },
    allies,
    enemies: ["a", "b"].map((instanceId, i) => ({
      ...base.enemies[0]!,
      instanceId,
      block: 0,
      buffs: buffs[i] ?? [],
      currentHp: 200,
      maxHp: 200,
    })),
    hand: pile("h", hand, branch),
    drawPile: pile("d", draw),
    discardPile: pile("x", discard),
    exhaustPile: pile("e", exhaust),
  });
}
const play = (state: CombatState, id = "h0") => {
  const card = state.hand.find(({ instanceId }) => instanceId === id)!;
  const { targeting } = cardDefs.get(card.definitionId)!;
  const target = targeting === "SINGLE_ENEMY" ? "a" : null;
  return playCard(state, id, target, false, cardDefs, rng());
};
const lost = ({ enemies }: CombatState) =>
  enemies.map(({ currentHp }) => 200 - currentHp);
const stacks = ({ enemies }: CombatState, type: BuffInstance["type"]) =>
  enemies.map(
    ({ buffs }) => buffs.find((buff) => buff.type === type)?.stacks ?? 0
  );
const nextTurn = (state: CombatState) =>
  startPlayerTurn(endPlayerTurn(state), rng());
const ally = (currentHp = 20): AllyState => {
  const def = allyDefinitions[0]!;
  return {
    instanceId: "friend",
    definitionId: def.id,
    name: def.name,
    currentHp,
    maxHp: def.maxHp,
    block: 0,
    speed: def.speed,
    buffs: [],
    intentIndex: 0,
  };
};

describe("cards a deck is built around", () => {
  it("there are twelve of them, four for every hero to find", () => {
    const heroes = pillarCardDefinitions.map(({ characterId }) => characterId);
    expect(heroes).toHaveLength(12);
    expect(heroes.filter((hero) => hero === undefined)).toHaveLength(4);
    for (const hero of ["griot", "bibliothecaire"])
      expect(heroes.filter((id) => id === hero)).toHaveLength(2);
    expect(heroes.filter((id) => id === "fou")).toHaveLength(3);
  });

  it("a fight where they were played can be saved", () => {
    for (const { id } of pillarCardDefinitions) {
      const state = play(scene([id]));
      expect(CombatStateSchema.safeParse(state).success, id).toBe(true);
    }
  });
});

describe("The Scriptorium", () => {
  it("strikes all enemies for each card upgraded in combat", () => {
    const start = play(scene(["scriptorium", "strike", "defend", "strike"]));
    // Its own upgrade, as it is played.
    expect(lost(start)).toEqual([5, 5]);
    const inked = { ...start.player, inkCurrent: 5 };
    const calligraphy = applyInkPower(
      { ...start, player: inked },
      "CALLIGRAPHIE",
      null,
      cardDefs,
      rng()
    );
    // Calligraphy upgrades two cards.
    expect(lost(calligraphy)).toEqual([15, 15]);
  });

  it("does not answer a card that is already upgraded", () => {
    const state = play(scene(["scriptorium", "strike"], { branch: "B" }));
    expect(state.hand[0]!.upgraded).toBe(true);
    expect(lost(state)).toEqual([6, 6]);
    expect(lost(play(state, "h1"))[0]).toBeGreaterThan(6);
    expect(lost(play(state, "h1"))[1]).toBe(6);
  });
});

describe("Blood Drum", () => {
  const bleed = (stacks: number): BuffInstance[] => [
    { type: "BLEED", stacks, duration: 4 },
  ];
  const close = (state: CombatState) =>
    advanceRefrain({ ...state, rhythmStreak: 2 }, rng(), "test");

  it("opens every wound when the Refrain closes, once per turn", () => {
    const start = play(scene(["blood_drum"], { buffs: [bleed(5), bleed(2)] }));
    // 3 more on each enemy, as it is played.
    expect(stacks(start, "BLEED")).toEqual([8, 5]);
    const once = close(start);
    expect(lost(once)).toEqual([8, 5]);
    expect(stacks(once, "BLEED")).toEqual([8, 5]);
    expect(lost(close(once))).toEqual([8, 5]);
    // Two drums, two Refrains.
    const two = play(
      play(scene(["blood_drum", "blood_drum"], { buffs: [bleed(5)] })),
      "h1"
    );
    expect(lost(close(close(close(two))))).toEqual([22, 12]);
  });

  it("B makes every enemy bleed first", () => {
    const start = play(
      scene(["blood_drum"], { buffs: [bleed(5)], branch: "B" })
    );
    expect(lost(close(start))).toEqual([10, 5]);
  });
});

describe("The Alembic", () => {
  const poison = (stacks: number): BuffInstance[][] => [
    [{ type: "POISON", stacks }],
  ];

  it("turns half the Poison of an enemy into Block and Ink", () => {
    const state = play(scene(["alembic"], { buffs: poison(17) }));
    expect(stacks(state, "POISON")).toEqual([9, 0]);
    expect(state.player).toMatchObject({ block: 12, inkCurrent: 2 });
  });

  it("is worth its 4 Block without Poison, and stops at 20", () => {
    expect(play(scene(["alembic"])).player.block).toBe(4);
    const state = play(scene(["alembic"], { buffs: poison(60) }));
    expect(stacks(state, "POISON")).toEqual([30, 0]);
    expect(state.player.block).toBe(24);
  });

  it("B takes out a third only, for the same gain", () => {
    const state = play(scene(["alembic"], { buffs: poison(18), branch: "B" }));
    expect(stacks(state, "POISON")).toEqual([12, 0]);
    expect(state.player).toMatchObject({ block: 14, inkCurrent: 2 });
  });
});

describe("Tottering Pile", () => {
  const total = (state: CombatState) =>
    lost(state).reduce((sum, hp) => sum + hp);

  it("strikes at once, then turns one more card each turn", () => {
    const start = play(
      scene(["tottering_pile"], { draw: ["strike", "strike", "defend"] })
    );
    expect(start.hand).toHaveLength(1);
    expect(total(start)).toBe(8);
    const next = nextTurn(start);
    expect(next.hand).toHaveLength(0);
    expect(next.discardPile).toHaveLength(3);
    expect(total(next)).toBe(16);
  });

  it("answers the cards that discard at random", () => {
    const start = play(
      scene(["tottering_pile", "catalogue", "strike"], {
        draw: ["strike", "strike", "strike"],
      })
    );
    // Two cards of the hand may be the ones thrown: the catalogue is held.
    const held = { ...start, hand: pile("n", ["catalogue", "strike"]) };
    expect(total(play(held, "n0")) - total(start)).toBe(8);
  });
});

describe("Herbarium", () => {
  it("strikes with the HP cards give back, up to 12 per turn", () => {
    const hand = ["herbarium", "healing_script", "healing_script"];
    const start = play(scene([...hand, "healing_script"]));
    const healed = play(start, "h1");
    const hp = healed.player.currentHp - start.player.currentHp;
    expect(hp).toBeGreaterThan(0);
    expect(lost(healed)).toEqual([hp, hp]);
    expect(lost(play(play(healed, "h2"), "h3"))).toEqual([12, 12]);
  });

  it("works at full HP, but not with a potion", () => {
    const start = play(
      scene(["herbarium", "healing_script"], { player: { currentHp: 80 } })
    );
    expect(lost(play(start, "h1"))[0]).toBeGreaterThan(0);
    const potion = resolveEffect(
      start,
      { type: "HEAL", value: 10 },
      { source: "player", target: "player" },
      rng()
    );
    expect(lost(potion)).toEqual([0, 0]);
  });
});

describe("Herbarium B", () => {
  it("heals, and strikes with it", () => {
    const state = play(scene(["herbarium"], { branch: "B" }));
    expect(state.player.currentHp).toBe(53);
    expect(lost(state)).toEqual([3, 3]);
  });
});

describe("Bankruptcy", () => {
  it("strikes harder for each Energy borrowed this turn", () => {
    expect(lost(play(scene(["bankruptcy"])))).toEqual([8, 0]);
    const start = scene(["frisson_du_risque", "bankruptcy"]);
    expect(lost(play(play(start), "h1"))[0]).toBeGreaterThanOrEqual(24);
  });

  it("counts a debt the Fool's passive erased, and forgets it next turn", () => {
    const start: CombatState = {
      ...scene(["frisson_du_risque", "bankruptcy"]),
      openingTrait: "FOU_DEBT",
    };
    const borrowed = play(start);
    expect(borrowed.pendingEnergyDebt ?? 0).toBe(0);
    expect(lost(play(borrowed, "h1"))[0]).toBeGreaterThanOrEqual(24);
    const later = { ...nextTurn(borrowed), hand: pile("n", ["bankruptcy"]) };
    const energy = { ...later.player, energyCurrent: 3, strength: 0 };
    expect(lost(play({ ...later, player: energy }, "n0"))).toEqual([8, 0]);
  });
});

describe("Book Pyre", () => {
  it("counts the cards already exhausted, then each new one", () => {
    const start = play(
      scene(["book_pyre", "eldritch_pact"], { exhaust: ["strike", "defend"] })
    );
    // 2 for the cards in the exhaust pile, 2 of its own.
    expect(stacks(start, "POISON")).toEqual([4, 4]);
    expect(stacks(play(start, "h1"), "POISON")).toEqual([6, 6]);
  });

  it("B burns the cheapest card of the discard pile for 1 Strength", () => {
    const state = play(
      scene(["book_pyre"], { discard: ["strike"], branch: "B" })
    );
    expect(state.discardPile).toHaveLength(0);
    expect(state.player.strength).toBe(1);
    expect(stacks(state, "POISON")).toEqual([3, 3]);
  });
});

describe("Collection of Misfortunes", () => {
  it("is an attack without a clog, and burns those in hand", () => {
    expect(lost(play(scene(["misfortune_collection"])))).toEqual([4, 4]);
    const state = play(
      scene(["misfortune_collection", "dazed", "haunting_regret"])
    );
    expect(lost(state)).toEqual([16, 16]);
    expect(state.hand).toHaveLength(0);
    expect(state.exhaustPile).toHaveLength(2);
  });

  it("B burns two more from the discard pile", () => {
    const state = play(
      scene(["misfortune_collection", "dazed"], {
        draw: ["strike"],
        discard: ["dazed", "dazed", "dazed"],
        branch: "B",
      })
    );
    // 5, 7 for the one in hand, 14 for two of the three in the discard pile.
    expect(lost(state)).toEqual([26, 26]);
  });
});

describe("Bramble Hedge", () => {
  it("strikes with twice the Thorns, its own included", () => {
    expect(lost(play(scene(["bramble_hedge"])))).toEqual([4, 4]);
    const thorns: BuffInstance[] = [{ type: "THORNS", stacks: 5 }];
    const state = play(scene(["bramble_hedge"], { player: { buffs: thorns } }));
    expect(lost(state)).toEqual([14, 14]);
  });
});

describe("Travel Journal", () => {
  it("counts each realm once, its own included", () => {
    const hand = ["travel_journal", "strike", "strike", "iron_samovar"];
    const start = scene(hand);
    expect(lost(play(start))).toEqual([5, 0]);
    // The Library, the Russian steppes, then Greece.
    const travelled = play(play(play(start, "h1"), "h2"), "h3");
    expect(countRealmsPlayed(travelled)).toBe(2);
    expect(lost(play(travelled))[0]! - lost(travelled)[0]!).toBe(15);
  });
});

describe("The Lectern", () => {
  const draw = Array<string>(8).fill("defend");
  it("answers the first costly card of a turn", () => {
    const start = play(
      scene(["lectern", "mjolnir_echo", "mjolnir_echo", "strike"], { draw })
    );
    expect(play(start, "h3").hand).toHaveLength(2);
    const costly = play(start, "h1");
    expect(costly.hand).toHaveLength(4);
    expect(costly.player.energyCurrent).toBe(
      start.player.energyCurrent - 4 + 1
    );
    expect(play(costly, "h2").hand).toHaveLength(3);
  });

  it("answers a card that costs 2, not one that costs 1", () => {
    const start = play(scene(["lectern", "permafrost_ward"], { draw }));
    expect(play(start, "h1").hand).toHaveLength(2);
  });
});

describe("The Storyteller's Table", () => {
  it("gives Block each turn without an ally, and when one acts", () => {
    const alone = play(scene(["storytellers_table"]));
    expect(alone.player.block).toBe(6);
    expect(nextTurn(alone).player.block).toBe(4);
    const together = play(scene(["storytellers_table"], { allies: [ally()] }));
    expect(nextTurn(together).player.block).toBe(0);
    const acted = executeAlliesTurn(together, allyDefs, rng());
    expect(acted.player.block).toBeGreaterThanOrEqual(4);
  });

  it("B calls an ally at once, or draws without one", () => {
    const options = { branch: "B" as const, draw: ["strike"] };
    expect(play(scene(["storytellers_table"], options)).hand).toHaveLength(1);
    const called = play(
      scene(["storytellers_table"], { ...options, allies: [ally()] })
    );
    expect(called.hand).toHaveLength(0);
    // 7 as it is played, 5 as the ally acts.
    expect(called.player.block).toBeGreaterThanOrEqual(12);
  });

  it("keeps an ally standing once per fight", () => {
    const start = play(scene(["storytellers_table"], { allies: [ally(5)] }));
    const hit = (state: CombatState) =>
      resolveEffect(
        state,
        { type: "DAMAGE", value: 40 },
        {
          source: { type: "enemy", instanceId: "a" },
          target: { type: "ally", instanceId: "friend" },
        },
        rng()
      );
    const saved = hit(start);
    expect(saved.allies[0]!.currentHp).toBe(1);
    expect(hit(saved).allies[0]!.currentHp).toBeLessThanOrEqual(0);
  });
});
