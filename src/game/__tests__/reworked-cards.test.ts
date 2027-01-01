import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { allyDefinitions, buildCardDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import { startPlayerTurn } from "../engine/combat";
import { getBorrowedEnergy } from "../engine/pillar-effects";
import { servesPillar } from "../engine/pillar-offers";
import { createRNG } from "../engine/rng";
import { CombatStateSchema, type CombatState } from "../schemas/combat-state";
import type { AllyState, BuffInstance } from "../schemas/entities";

const cardDefs = buildCardDefsMap();
const rng = () => createRNG("reworked-cards");
const allyDef = allyDefinitions[0]!;
const ally: AllyState = {
  instanceId: "ally",
  definitionId: allyDef.id,
  name: allyDef.name,
  currentHp: allyDef.maxHp,
  maxHp: allyDef.maxHp,
  block: 0,
  speed: allyDef.speed,
  buffs: [],
  intentIndex: 0,
};

interface Scene {
  /** "card+" is an upgraded one. */
  hand?: string[];
  draw?: string[];
  discard?: string[];
  branch?: "A" | "B";
  buffs?: BuffInstance[];
  allies?: AllyState[];
  player?: Partial<CombatState["player"]>;
}
const pile = (prefix: string, ids: string[]) =>
  ids.map((id, i) => ({
    instanceId: `${prefix}${i}`,
    definitionId: id.replace("+", ""),
    upgraded: id.endsWith("+"),
  }));

/** Plays `played` with the other cards of the scene in hand. */
function play(played: string, scene: Scene = {}, inked = false): CombatState {
  const { hand = [], draw = [], discard = [], branch, buffs = [] } = scene;
  const base = makeTestCombat();
  const definition = cardDefs.get(played)!;
  const before = makeTestCombat({
    player: {
      ...base.player,
      currentHp: 50,
      maxHp: 80,
      block: 0,
      strength: 0,
      focus: 0,
      buffs: [],
      inkCurrent: inked ? 2 : 0,
      inkMax: 9,
      inkPerCardChance: 0,
      energyCurrent: 5,
      ...scene.player,
    },
    allies: scene.allies ?? [],
    enemies: ["a", "b"].map((instanceId, i) => ({
      ...base.enemies[0]!,
      instanceId,
      block: 0,
      buffs: i === 0 ? buffs : [],
      currentHp: 200,
      maxHp: 200,
    })),
    hand: [
      {
        instanceId: "played",
        definitionId: played,
        upgraded: branch !== undefined,
        upgradeBranch: branch,
      },
      ...pile("h", hand),
    ],
    drawPile: pile("d", draw),
    discardPile: pile("x", discard),
    exhaustPile: [],
  });
  const after = playCard(
    before,
    "played",
    definition.targeting === "SINGLE_ENEMY" ? "a" : null,
    inked,
    cardDefs,
    rng()
  );
  // A fight saved right after the card is read back as it was.
  expect(CombatStateSchema.safeParse(after).success).toBe(true);
  return after;
}
const lost = (state: CombatState, index = 0) =>
  200 - state.enemies[index]!.currentHp;
const stacks = (state: CombatState, type: BuffInstance["type"]) =>
  getBuffStacks(state.player.buffs, type);
const handIds = (state: CombatState) =>
  state.hand.map(({ definitionId }) => definitionId);

describe("Archive Seal", () => {
  const discarded = (branch?: "A" | "B") => {
    const seal = {
      instanceId: "seal",
      definitionId: "fortify",
      upgraded: branch !== undefined,
      upgradeBranch: branch,
    };
    const base = play("defend", { draw: ["strike"] });
    return playCard(
      {
        ...base,
        player: { ...base.player, block: 0, energyCurrent: 3 },
        hand: [...pile("f", ["fur_binding"]), seal],
      },
      "f0",
      null,
      false,
      cardDefs,
      rng()
    );
  };

  it("protects when played, and as much when discarded at random", () => {
    expect(play("fortify").player.block).toBe(8);
    // 12 from Fur Binding, which throws the seal away.
    expect(discarded().player.block).toBe(12 + 8);
    expect(discarded("A").player.block).toBe(12 + 12);
  });

  it("B draws a card when it falls", () => {
    const fallen = discarded("B");
    expect(fallen.player.block).toBe(12 + 10);
    expect(handIds(fallen)).toEqual(["strike"]);
    expect(handIds(play("fortify", { branch: "B", draw: ["strike"] }))).toEqual(
      []
    );
  });
});

describe("Stacked Volumes", () => {
  const hand = ["strike", "strike", "strike"];
  const draw = ["defend", "defend", "defend"];

  it("counts the card it just drew, and not itself", () => {
    expect(play("brace", { hand, draw }).player.block).toBe(4 * 2);
    expect(play("brace", { hand, draw, branch: "A" }).player.block).toBe(4 * 3);
    expect(play("brace", { hand, draw, branch: "B" }).player.block).toBe(5 * 2);
  });

  it("gives nothing when it was the last card", () => {
    expect(play("brace", { player: { focus: 3 } }).player.block).toBe(0);
  });

  it("in Ink, draws two and takes one back first", () => {
    const after = play("brace", { hand, draw, discard: ["strike"] }, true);
    expect(after.hand).toHaveLength(6);
    expect(after.player.block).toBe(6 * 2);
  });
});

describe("Sphinx Riddle", () => {
  const vulnerable = (state: CombatState) =>
    state.enemies.map(({ buffs }) => getBuffStacks(buffs, "VULNERABLE"));

  it("answers the type of the card it draws", () => {
    const attack = play("sphinx_riddle", { draw: ["strike"] });
    expect(vulnerable(attack)).toEqual([2, 2]);
    expect(attack.player.block).toBe(0);

    const skill = play("sphinx_riddle", { draw: ["defend"] });
    expect(vulnerable(skill)).toEqual([0, 0]);
    expect(skill.player.block).toBe(8);

    const power = play("sphinx_riddle", { draw: ["ancient_grove"] });
    expect(power.player.energyCurrent).toBe(5 - 1 + 1);
    expect(power.player.block).toBe(0);
  });

  it("has nothing to say about a Status, nor without a card", () => {
    for (const draw of [["dazed"], []]) {
      const after = play("sphinx_riddle", { draw });
      expect(vulnerable(after)).toEqual([0, 0]);
      expect(after.player.block).toBe(0);
      expect(after.player.energyCurrent).toBe(4);
    }
  });

  it("B draws one more card, which it does not read", () => {
    const after = play("sphinx_riddle", {
      draw: ["defend", "strike"],
      branch: "B",
    });
    expect(after.hand).toHaveLength(2);
    expect(after.player.block === 10).not.toBe(vulnerable(after)[0]! > 0);
  });
});

describe("Scribal Resolve", () => {
  const hand = ["strike", "defend+", "dazed", "defend"];

  it("upgrades every card in hand but a Status", () => {
    const after = play("iron_will", { hand });
    expect(after.player.block).toBe(6);
    expect(after.hand.map(({ upgraded }) => upgraded)).toEqual([
      true,
      true,
      false,
      true,
    ]);
    expect(after.exhaustPile.map(({ definitionId }) => definitionId)).toEqual([
      "iron_will",
    ]);
  });

  it("B gives 1 Ink per card it upgraded", () => {
    const after = play("iron_will", { hand, branch: "B" });
    expect(after.player.inkCurrent).toBe(2);
    expect(play("iron_will", { branch: "B" }).player.inkCurrent).toBe(0);
  });
});

describe("Dual Script", () => {
  it("strikes once more per other upgraded card, four times at most", () => {
    const hits = (hand: string[], branch?: "A" | "B") =>
      lost(play("double_strike", { hand, branch }));
    expect(hits(["strike"])).toBe(2 * 4);
    expect(hits(["strike+"])).toBe(3 * 4);
    expect(hits(["strike+", "strike+", "strike+"])).toBe(4 * 4);
    expect(hits(["strike+", "strike+"], "A")).toBe(4 * 5);
  });

  it("gains Strength on every hit", () => {
    const after = play("double_strike", {
      hand: ["strike+"],
      player: { strength: 2 },
    });
    expect(lost(after)).toBe(3 * 6);
  });

  it("B upgrades a card once it has struck", () => {
    const after = play("double_strike", { hand: ["strike"], branch: "B" });
    expect(lost(after)).toBe(2 * 4);
    expect(after.hand[0]!.upgraded).toBe(true);
  });
});

it("Firebird Script costs nothing today, and is paid later", () => {
  const after = play("firebird_script");
  expect(after.player.block).toBe(9);
  expect(after.player.strength).toBe(1);
  expect(after.player.energyCurrent).toBe(5);
  expect(getBorrowedEnergy(after)).toBe(1);
  expect(servesPillar("bankruptcy", cardDefs.get("firebird_script")!)).toBe(
    true
  );
});

describe("Shield Wall", () => {
  it("covers the hero and the allies alike", () => {
    const after = play("shield_wall", { allies: [ally] });
    expect(after.player.block).toBe(7);
    expect(after.allies[0]!.block).toBe(7);
  });

  it("gives more to a hero alone", () => {
    expect(play("shield_wall").player.block).toBe(7 + 3);
    const thorny = play("shield_wall", { branch: "B", allies: [ally] });
    expect(stacks(thorny, "THORNS")).toBe(2);
  });
});

describe("Spirit Drum", () => {
  const draw = ["strike", "defend", "strike"];

  it("calls an ally, or draws one more card", () => {
    const alone = play("spirit_drum", { draw });
    expect(alone.hand).toHaveLength(2);
    const helped = play("spirit_drum", { draw, allies: [ally] });
    expect(helped.hand).toHaveLength(1);
    expect(helped.allies[0]!.intentIndex).toBe(1 % allyDef.abilities.length);
  });
});

describe("Obsidian Jab", () => {
  it("opens at once the wounds it adds to", () => {
    expect(lost(play("obsidian_jab"))).toBe(4 + 2);
    const bleeding = play("obsidian_jab", {
      buffs: [{ type: "BLEED", stacks: 5, duration: 3 }],
    });
    expect(lost(bleeding)).toBe(4 + 7);
    expect(getBuffStacks(bleeding.enemies[0]!.buffs, "BLEED")).toBe(7);
    expect(lost(bleeding, 1)).toBe(0);
  });
});

describe("Frost Nail", () => {
  it("gains more Thorns from a target already Weak", () => {
    expect(stacks(play("frost_nail"), "THORNS")).toBe(1);
    const buffs: BuffInstance[] = [{ type: "WEAK", stacks: 1, duration: 2 }];
    expect(stacks(play("frost_nail", { buffs }), "THORNS")).toBe(3);
  });

  it("B makes it Weak for the next one, not for itself", () => {
    const after = play("frost_nail", { branch: "B" });
    expect(stacks(after, "THORNS")).toBe(1);
    expect(getBuffStacks(after.enemies[0]!.buffs, "WEAK")).toBe(1);
  });
});

describe("Sun Ritual", () => {
  it("burns the cheapest card of the discard pile for Strength", () => {
    const after = play("sun_ritual", {
      discard: ["iron_samovar", "strike", "dazed"],
    });
    expect(after.player.block).toBe(8);
    expect(after.player.strength).toBe(2);
    expect(after.exhaustPile.map(({ definitionId }) => definitionId)).toEqual([
      "dazed",
    ]);
  });

  it("gives no Strength when there is nothing to offer", () => {
    const after = play("sun_ritual");
    expect(after.player.strength).toBe(0);
    expect(after.exhaustPile).toEqual([]);
  });

  it("feeds what answers an exhausted card", () => {
    const withAshes = play("venomous_ashes", { hand: ["sun_ritual"] });
    const after = playCard(
      { ...withAshes, discardPile: pile("x", ["strike"]) },
      "h0",
      null,
      false,
      cardDefs,
      rng()
    );
    expect(getBuffStacks(after.enemies[0]!.buffs, "POISON")).toBeGreaterThan(0);
  });
});

it("Permafrost Ward keeps part of its Block for the next turn", () => {
  const nextTurn = (branch?: "A" | "B") =>
    startPlayerTurn(
      { ...play("permafrost_ward", { branch }), phase: "ALLIES_ENEMIES_TURN" },
      rng()
    ).player.block;
  expect(play("permafrost_ward").player.block).toBe(20);
  expect(nextTurn()).toBe(10);
  expect(nextTurn("A")).toBe(14);
});
