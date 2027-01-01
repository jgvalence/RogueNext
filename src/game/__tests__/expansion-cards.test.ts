import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { allyDefinitions, buildCardDefsMap, enemyDefinitions } from "../data";
import { countFallenAllies, getRunAllies } from "../engine/ally-actions";
import { buildUpgradedCardDefinition } from "../engine/card-upgrades";
import { getCardEnergyCost } from "../engine/card-cost";
import { canPlayCard, canPlayCardInked, playCard } from "../engine/cards";
import { endPlayerTurn, startPlayerTurn } from "../engine/combat";
import { resolveEffects } from "../engine/effects";
import { executeAlliesTurn } from "../engine/enemies";
import { forecastEnemyTurn } from "../engine/enemy-turn-forecast";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { getInkDebt, getStains } from "../engine/ink-gambles";
import { applyRelicsOnCardPlayed } from "../engine/relics";
import { advanceRefrain } from "../engine/rhythm";
import { createRNG, type RNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";
import type { AllyState, BuffInstance } from "../schemas/entities";

const cardDefs = buildCardDefsMap();
const allyDefs = new Map(allyDefinitions.map((def) => [def.id, def]));
const enemyDefs = new Map(enemyDefinitions.map((def) => [def.id, def]));
const rng = () => createRNG("expansion-cards");
/** A coin that always falls on the same side. */
const fixed = (value: number): RNG => ({ ...rng(), next: () => value });

const ally = (id: string, overrides: Partial<AllyState> = {}): AllyState => {
  const def = allyDefs.get(id)!;
  return {
    instanceId: `ally-${id}`,
    definitionId: id,
    name: def.name,
    currentHp: def.maxHp,
    maxHp: def.maxHp,
    block: 0,
    speed: def.speed,
    buffs: [],
    intentIndex: 0,
    ...overrides,
  };
};

interface SceneOptions {
  allies?: AllyState[];
  player?: Partial<CombatState["player"]>;
  drawPile?: string[];
  branch?: "A" | "B";
}
function scene(
  hand: string[],
  { allies = [], player = {}, drawPile = [], branch }: SceneOptions = {}
): CombatState {
  const base = makeTestCombat();
  const deck = (prefix: string, ids: string[]) =>
    ids.map((definitionId, i) => ({
      instanceId: `${prefix}${i}`,
      definitionId,
      upgraded: branch !== undefined && i === 0 && prefix === "h",
      upgradeBranch: branch,
    }));
  return makeTestCombat({
    player: {
      ...base.player,
      currentHp: 50,
      maxHp: 80,
      block: 0,
      inkCurrent: 0,
      inkMax: 3,
      inkPerCardChance: 0,
      energyCurrent: 10,
      energyMax: 3,
      drawCount: 0,
      ...player,
    },
    allies,
    enemies: ["a", "b"].map((instanceId) => ({
      ...base.enemies[0]!,
      instanceId,
      block: 0,
      buffs: [],
      currentHp: 200,
      maxHp: 200,
    })),
    hand: deck("h", hand),
    drawPile: deck("d", drawPile),
    discardPile: [],
    exhaustPile: [],
  });
}
const play = (
  state: CombatState,
  id = "h0",
  { inked = false, random = rng() } = {}
) => {
  const card = state.hand.find((c) => c.instanceId === id)!;
  const { targeting } = cardDefs.get(card.definitionId)!;
  return playCard(
    state,
    id,
    targeting === "SINGLE_ENEMY" ? "a" : null,
    inked,
    cardDefs,
    random
  );
};
const nextTurn = (state: CombatState) =>
  startPlayerTurn(endPlayerTurn(state), rng());
const hp = (state: CombatState, id = "a") =>
  state.enemies.find((enemy) => enemy.instanceId === id)!.currentHp;
const costOf = (state: CombatState, id = "h0") => {
  const card = state.hand.find((c) => c.instanceId === id)!;
  const def = cardDefs.get(card.definitionId)!;
  return getCardEnergyCost(state, def, def.energyCost, id);
};
const withBuffs = (state: CombatState, ...buffs: BuffInstance[]) => ({
  ...state,
  enemies: state.enemies.map((enemy) => ({ ...enemy, buffs })),
});
const enemyHits = (state: CombatState, damage: number) =>
  resolveEffects(
    state,
    [{ type: "DAMAGE", value: damage }],
    { source: { type: "enemy", instanceId: "a" }, target: "player" },
    rng()
  );

describe("cards about companions", () => {
  it("Written Order makes the fastest ally act, or gives Block", () => {
    const alone = play(scene(["written_order"]));
    expect(alone.player.block).toBe(7);

    const start = scene(["written_order"], {
      allies: [ally("ward_knight"), ally("ink_familiar")],
    });
    const state = play(start);
    expect(state.player.block).toBe(3);
    // The Familiar nibbles, and prepares its other action.
    expect(hp(state) + hp(state, "b")).toBe(396);
    expect(state.allies.map(({ intentIndex }) => intentIndex)).toEqual([0, 1]);
  });

  it("Guard's Oath sends the next blow, and only that one, to an ally", () => {
    const state = play(
      scene(["guard_oath"], { allies: [ally("ward_knight")] })
    );
    expect(state.player.block).toBe(5);
    const first = enemyHits(state, 9);
    expect(first.player).toMatchObject({ block: 5, currentHp: 50 });
    expect(first.allies[0]!.currentHp).toBe(28 - 9);
    const second = enemyHits(first, 9);
    expect(second.player).toMatchObject({ block: 0, currentHp: 46 });
    expect(second.allies[0]!.currentHp).toBe(28 - 9);
    // The promise is for this turn.
    expect(enemyHits(nextTurn(state), 9).allies[0]!.currentHp).toBe(28);
    expect(play(scene(["guard_oath"])).player.block).toBe(8);
  });

  it("announces the guarded blow on the ally, like the forecast", () => {
    const start = scene(["guard_oath"], { allies: [ally("ward_knight")] });
    const slime = enemyDefs.get("ink_slime")!;
    const intentIndex = slime.abilities.findIndex(({ effects }) =>
      effects.some(({ type }) => type === "DAMAGE")
    );
    const attackers = {
      ...start,
      turnNumber: 1,
      enemies: start.enemies.map((enemy) => ({
        ...enemy,
        definitionId: "ink_slime",
        intentIndex,
      })),
    };
    const total = (state: CombatState) =>
      computeIncomingDamage(state, enemyDefs).player.total;
    const guarded = play(attackers);
    expect(total(guarded)).toBeLessThan(total(attackers));
    const seen = computeIncomingDamage(guarded, enemyDefs);
    const forecast = forecastEnemyTurn({
      combat: guarded,
      relicIds: [],
      enemyDefs,
      allyDefs,
    });
    expect(forecast.player.hpLoss).toBe(seen.player.hpLoss);
    expect(forecast.allies["ally-ward_knight"]!.hpLoss).toBeGreaterThan(0);
  });

  it("Road Companion turns the actions of allies into Ink", () => {
    const three = ["ink_familiar", "ward_knight", "scribe_apprentice"];
    const state = play(
      scene(["road_companion"], {
        allies: three.map((id) => ally(id, { intentIndex: 0 })),
        branch: "B",
      })
    );
    const acted = executeAlliesTurn(state, allyDefs, rng());
    // Twice per turn at most, whatever the number of allies.
    expect(acted.player.inkCurrent).toBe(2);
    expect(acted.allies.map(({ block }) => block)).toEqual([3, 3, 3]);
  });

  it("Road Companion gives Ink every other turn to a lone hero", () => {
    let state = { ...play(scene(["road_companion"])), turnNumber: 1 };
    const ink = [2, 3, 4, 5].map(() => {
      state = nextTurn(state);
      return state.player.inkCurrent;
    });
    expect(ink).toEqual([1, 1, 2, 2]);
  });

  it("Paper Reinforcement calls a Familiar for this fight only", () => {
    const state = play(scene(["paper_reinforcement"]));
    expect(state.allies).toHaveLength(1);
    expect(state.allies[0]).toMatchObject({
      definitionId: "ink_familiar",
      currentHp: 6,
      maxHp: 6,
      isSummoned: true,
    });
    expect(getRunAllies(state)).toEqual([]);
    const dead = {
      ...state,
      allies: state.allies.map((entry) => ({ ...entry, currentHp: 0 })),
    };
    expect(countFallenAllies(dead)).toBe(0);
    expect(CombatStateSchema.parse(state).allies[0]!.isSummoned).toBe(true);
  });

  it("Paper Reinforcement heals the ally who misses the most HP", () => {
    const state = play(
      scene(["paper_reinforcement"], {
        allies: [
          ally("ink_familiar", { currentHp: 12 }),
          ally("ward_knight", { currentHp: 10 }),
        ],
      })
    );
    expect(state.allies.map(({ currentHp }) => currentHp)).toEqual([12, 16]);
  });

  it("Common Charge costs 1 less with an ally, who strikes too", () => {
    const alone = scene(["common_charge"]);
    expect(costOf(alone)).toBe(3);
    const start = scene(["common_charge"], { allies: [ally("ink_familiar")] });
    expect(costOf(start)).toBe(2);
    expect(hp(play(alone))).toBe(174);
    expect(hp(play(start))).toBe(170);
  });

  it("Last Page sends an ally away until the end of the fight", () => {
    const pile = ["strike", "strike", "strike", "strike"];
    const start = scene(["last_page"], {
      allies: [ally("ward_knight", { currentHp: 5 })],
      drawPile: pile,
    });
    const state = play(start);
    expect(state.player.energyCurrent).toBe(13);
    expect(state.hand).toHaveLength(3);
    expect(state.allies).toEqual([]);
    // Neither lost for the run, nor counted among the fallen.
    expect(getRunAllies(state)).toMatchObject([
      { definitionId: "ward_knight", currentHp: 5 },
    ]);
    expect(countFallenAllies(state)).toBe(0);

    const alone = play(scene(["last_page"], { drawPile: pile }));
    expect(alone.player).toMatchObject({ currentHp: 44, energyCurrent: 11 });
    expect(alone.hand).toEqual([]);
  });
});

describe("cards about Ink", () => {
  it("Overflow turns the Ink above the maximum into damage", () => {
    const start = scene(["ink_overflow", "ink_on_credit"], {
      player: { inkCurrent: 2 },
    });
    // Without the power, the same Ink is simply lost.
    expect(hp(play(start, "h1"))).toBe(200);
    const state = play(play(start), "h1");
    expect(state.player.inkCurrent).toBe(3);
    expect([hp(state), hp(state, "b")]).toEqual([194, 194]);
  });

  it("Overflow also counts the Ink of relics", () => {
    const powered = play(
      scene(["ink_overflow"], { player: { inkCurrent: 3 } })
    );
    const after = applyRelicsOnCardPlayed(
      powered,
      ["scholars_stone"],
      "ATTACK",
      { rng: rng() }
    );
    expect(hp(after)).toBe(197);
  });

  it("Blotter turns the Ink above the maximum into Block", () => {
    const start = scene(["blotting_paper", "ink_on_credit"], {
      player: { inkCurrent: 2 },
    });
    expect(play(start, "h1").player.block).toBe(0);
    const state = play(play(start), "h1");
    // 3 Ink gained with room for a single one.
    expect(state.player).toMatchObject({ inkCurrent: 3, block: 6 });
    // No Ink lost, no Block.
    const room = play(
      play(
        scene(["blotting_paper", "ink_on_credit"], { player: { inkMax: 9 } })
      ),
      "h1"
    );
    expect(room.player.block).toBe(0);
  });

  it("Blotter and Overflow both answer the same Ink", () => {
    const start = scene(["blotting_paper", "ink_overflow", "ink_on_credit"], {
      player: { inkCurrent: 2 },
    });
    const state = play(play(play(start), "h1"), "h2");
    expect(state.player.block).toBe(6);
    expect([hp(state), hp(state, "b")]).toEqual([194, 194]);
  });

  it("Palimpsest pays for one card with Ink, then exhausts it", () => {
    const inked = [...cardDefs.values()].find(
      (def) =>
        def.inkedVariant?.inkMarkCost === 2 &&
        def.type === "ATTACK" &&
        ![...def.effects, ...def.inkedVariant.effects].some(
          ({ type }) => type === "EXHAUST"
        )
    )!;
    const start = scene(["palimpsest", inked.id, inked.id]);
    expect(canPlayCardInked(start, "h1", cardDefs)).toBe(false);
    const state = play(start);
    expect(state.player.block).toBe(3);
    // A card played without Ink leaves it for later in the turn.
    const plain = play(state, "h2");
    expect(plain.exhaustPile).toEqual([]);
    const spent = play(plain, "h1", { inked: true });
    expect(spent.player.inkCurrent).toBe(0);
    expect(spent.exhaustPile.map(({ instanceId }) => instanceId)).toEqual([
      "h1",
    ]);
    expect(canPlayCardInked(nextTurn(state), "h1", cardDefs)).toBe(false);
  });

  it("Stain waits two turns, then strikes for the Ink poured", () => {
    const state = play(scene(["ink_stain"], { player: { inkCurrent: 3 } }));
    expect(state.player.inkCurrent).toBe(0);
    expect(getStains(state.enemies[0]!)).toEqual([
      { turn: state.turnNumber + 2, damage: 12 },
    ]);
    const waiting = nextTurn(state);
    expect(hp(waiting)).toBe(200);
    const struck = nextTurn(waiting);
    expect(hp(struck)).toBe(188);
    expect(getStains(struck.enemies[0]!)).toEqual([]);
    expect(hp(nextTurn(struck))).toBe(188);
  });

  it("Stain can win the fight at the start of a turn", () => {
    const start = play(scene(["ink_stain"], { player: { inkCurrent: 3 } }));
    const last = {
      ...start,
      enemies: [{ ...start.enemies[0]!, currentHp: 12 }],
    };
    expect(nextTurn(nextTurn(last)).phase).toBe("COMBAT_WON");
  });

  it("Ink on Credit takes back 2 Ink once", () => {
    const state = play(scene(["ink_on_credit"]));
    expect(state.player.inkCurrent).toBe(3);
    expect(getInkDebt(state)).toBe(2);
    const second = nextTurn(state);
    expect(second.player.inkCurrent).toBe(1);
    expect(nextTurn(second).player.inkCurrent).toBe(1);
  });

  it("Blank Page protects better an empty inkwell", () => {
    expect(play(scene(["empty_page"])).player.block).toBe(14);
    const start = scene(["empty_page"], { player: { inkCurrent: 1 } });
    expect(play(start).player.block).toBe(5);
  });

  it("Heads or Tails hits hard, or gives Energy back", () => {
    const start = scene(["heads_or_tails"]);
    const heads = play(start, "h0", { random: fixed(0.1) });
    expect([hp(heads), heads.player.energyCurrent]).toEqual([176, 8]);
    const tails = play(start, "h0", { random: fixed(0.9) });
    expect([hp(tails), tails.player.energyCurrent]).toEqual([192, 10]);
    // Double Down doubles whichever side comes up.
    const doubled = { ...start, nextCardDoubleDamage: true };
    expect(hp(play(doubled, "h0", { random: fixed(0.9) }))).toBe(184);
  });
});

describe("the Refrain", () => {
  const beat = (state: CombatState) => advanceRefrain(state, rng(), "test");

  it("closes on the second beat once per turn with Choir", () => {
    const start = scene(["griot_choir"], { branch: "B" });
    const energy = (state: CombatState) => state.player.energyCurrent;
    const state = play(start);
    const closed = beat(beat(state));
    expect(energy(closed)).toBe(energy(state) + 1);
    expect(closed.player.inkCurrent).toBe(1);
    // The next one of the turn needs its three beats, and gives no Ink.
    const again = beat(beat(closed));
    expect(energy(again)).toBe(energy(closed));
    expect(energy(beat(again))).toBe(energy(closed) + 1);
    expect(beat(again).player.inkCurrent).toBe(1);
    const later = nextTurn(beat(again));
    expect(energy(beat(beat(later)))).toBe(energy(later) + 1);
  });

  it("Last Couplet costs 1 less per Refrain and doubles both ailments", () => {
    const start = withBuffs(
      scene(["last_couplet"]),
      { type: "POISON", stacks: 3 },
      { type: "BLEED", stacks: 4, duration: 2 }
    );
    expect(costOf(start)).toBe(4);
    expect(costOf(beat(beat(beat(start))))).toBe(3);
    const manyRefrains = Array.from({ length: 30 }).reduce<CombatState>(
      (state) => beat(state),
      start
    );
    expect(costOf(manyRefrains)).toBe(1);
    const state = play(start);
    for (const enemy of state.enemies)
      expect(enemy.buffs).toMatchObject([
        { type: "POISON", stacks: 10 },
        { type: "BLEED", stacks: 8, duration: 2 },
      ]);
    expect(state.exhaustPile).toHaveLength(1);
  });
});

describe("cards at 4 and 5 Energy", () => {
  it("Living Archive costs 1 less each time it comes back", () => {
    const start = scene(["living_archive"]);
    const archive = (state: CombatState) => ({
      ...state,
      hand: [],
      archivedCards: state.hand,
    });
    const back = nextTurn(archive(start));
    expect(costOf(back)).toBe(3);
    expect(costOf(nextTurn(archive(back)))).toBe(2);
    // Only the card that was away remembers it.
    expect(costOf({ ...back, hand: [...start.hand, ...back.hand] }, "h0")).toBe(
      3
    );
    expect(play(start).player.block).toBe(25);
  });

  it("The Great Work counts the other upgraded cards in hand", () => {
    const start = scene(["great_work", "strike", "defend"], { branch: "A" });
    // Its own upgrade does not count.
    expect(costOf(start)).toBe(5);
    const upgraded = {
      ...start,
      hand: start.hand.map((card) => ({ ...card, upgraded: true })),
    };
    expect(costOf(upgraded)).toBe(3);
    expect(hp(play(upgraded))).toBe(135);
  });

  it("All or Nothing borrows the Energy it lacks", () => {
    const start = scene(["all_or_nothing", "strike"], {
      player: { energyCurrent: 2 },
    });
    expect(canPlayCard(start, "h0", cardDefs)).toBe(true);
    const state = play(start);
    expect(hp(state)).toBe(140);
    expect(state.player.energyCurrent).toBe(0);
    expect(state.pendingEnergyDebt).toBe(3);
    expect(nextTurn(state).player.energyCurrent).toBe(0);
    expect(canPlayCard(state, "h1", cardDefs)).toBe(false);
    const rich = play(scene(["all_or_nothing"]));
    expect(rich.player.energyCurrent).toBe(5);
    expect(rich.pendingEnergyDebt ?? 0).toBe(0);
  });

  it("the Fool's first debt of a fight is still erased", () => {
    const start = scene(["all_or_nothing"], { player: { energyCurrent: 3 } });
    const state = play({ ...start, openingTrait: "FOU_DEBT" });
    expect(state.pendingEnergyDebt ?? 0).toBe(0);
    expect(state.openingTrait).toBeUndefined();
  });
});

describe("cards a deck is built around", () => {
  const poison = (state: CombatState) =>
    state.enemies.map(
      ({ buffs }) => buffs.find(({ type }) => type === "POISON")?.stacks ?? 0
    );

  it("Venomous Ashes poisons every enemy for each exhausted card", () => {
    const start = scene(["venomous_ashes", "eldritch_pact", "strike"]);
    const powered = play(start);
    // The card that grants the power does not set it off itself.
    expect(poison(powered)).toEqual([0, 0]);
    expect(poison(play(powered, "h1"))).toEqual([2, 2]);
    expect(poison(play(powered, "h2"))).toEqual([0, 0]);
  });

  it("two Venomous Ashes add up", () => {
    const start = scene(["venomous_ashes", "venomous_ashes", "eldritch_pact"]);
    const first = play(start);
    const second = play(first, "h1");
    // A power leaves play too: the first one answers the second.
    expect(poison(second)).toEqual([2, 2]);
    expect(poison(play(second, "h2"))).toEqual([6, 6]);
  });

  it("the Ink version of Iron Samovar has no maximum", () => {
    const start = scene(["iron_samovar"], { player: { inkCurrent: 3 } });
    const poisoned = {
      ...start,
      enemies: start.enemies.map((enemy) => ({
        ...enemy,
        buffs: [{ type: "POISON" as const, stacks: 20 }],
      })),
    };
    // 8 and at most 10; then 8 and 1 for each of the 48 Poison.
    expect(play(poisoned).player.block).toBe(18);
    expect(play(poisoned, "h0", { inked: true }).player.block).toBe(56);
  });

  it("the Ink version of Celtic Illumination poisons every enemy", () => {
    const start = scene(["celtic_illumination"], { player: { inkCurrent: 3 } });
    expect(poison(play(start))).toEqual([4, 0]);
    expect(poison(play(start, "h0", { inked: true }))).toEqual([5, 5]);
  });
});

it("cheaper upgrades change nothing but the cost", () => {
  for (const [id, branch] of [
    ["road_companion", "A"],
    ["common_charge", "A"],
    ["ink_overflow", "A"],
    ["venomous_ashes", "A"],
    ["griot_choir", "A"],
    ["heads_or_tails", "B"],
  ] as const) {
    const def = cardDefs.get(id)!;
    const cheaper = buildUpgradedCardDefinition(def, branch);
    expect(cheaper.energyCost).toBe(def.energyCost - 1);
    expect(cheaper.effects).toEqual(def.effects);
  }
});
