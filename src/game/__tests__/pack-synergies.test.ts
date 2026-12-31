import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import { initCombat } from "../engine/combat";
import { executeOneEnemyTurn, finalizeEnemyRound } from "../engine/enemies";
import { forecastEnemyTurn } from "../engine/enemy-turn-forecast";
import {
  DUOS,
  getPackHitBonus,
  getPackIntentExtras,
  getPackRule,
  PACKS,
} from "../engine/pack-synergies";
import { generateFloorMap } from "../engine/run";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import type { BiomeType } from "../schemas/enums";

const enemyDefs = buildEnemyDefsMap();
const rng = () => createRNG("packs");

/** A fight against these enemies, all announcing the ability of that name. */
function fight(ids: string[], level = 2, ability?: string): CombatState {
  const combat = initCombat(
    makeTestRunState({ floor: 2, selectedDifficultyLevel: level }),
    ids,
    enemyDefs,
    buildAllyDefsMap(),
    buildCardDefsMap(),
    rng()
  );
  return {
    ...combat,
    player: makeTestCombat().player,
    allies: [],
    enemies: combat.enemies.map((enemy) => {
      const def = enemyDefs.get(enemy.definitionId)!;
      const index = def.abilities.findIndex(({ name }) => name === ability);
      return {
        ...enemy,
        mechanicFlags: {},
        intentIndex: index >= 0 ? index : 0,
      };
    }),
  };
}
const act = (state: CombatState, index = 0) => {
  const enemy = state.enemies[index]!;
  return executeOneEnemyTurn(
    state,
    enemy,
    enemyDefs.get(enemy.definitionId)!,
    rng(),
    enemyDefs
  );
};

describe("enemies that help each other", () => {
  it("do not exist in D0", () => {
    const wolves = fight(["winter_wolf", "winter_wolf"], 0);
    expect(getPackHitBonus(wolves, wolves.enemies[0]!)).toBe(0);
    expect(getPackRule(wolves, wolves.enemies[0]!)).toBeNull();
    const golem = fight(["paper_golem", "quill_sprite"], 0, "Paper Shield");
    expect(act(golem).enemies[1]!.block).toBe(0);
  });

  it("start small in D1, and the label says the number used", () => {
    const golem = fight(["paper_golem", "quill_sprite"], 1, "Paper Shield");
    expect(getPackRule(golem, golem.enemies[0]!)?.value).toBe(5);
    expect(act(golem).enemies[1]!.block).toBe(5);

    const shaman = fight(["rune_shaman", "rune_berserker"], 1, "Ice Chant");
    expect(getPackRule(shaman, shaman.enemies[0]!)?.value).toBe(1);
    expect(getBuffStacks(act(shaman).enemies[1]!.buffs, "STRENGTH")).toBe(1);

    const cyclops = fight(["gorgon", "cyclops"], 1);
    const vulnerable = {
      ...cyclops,
      player: {
        ...cyclops.player,
        buffs: [{ type: "VULNERABLE" as const, stacks: 2, duration: 2 }],
      },
    };
    expect(getPackHitBonus(vulnerable, vulnerable.enemies[1]!)).toBe(2);
    expect(getPackRule(cyclops, cyclops.enemies[1]!)?.value).toBe(2);
  });

  it("leave one more turn before the ritual ends in D1", () => {
    let state = fight(["cultist_scribe"], 1);
    expect(getPackRule(state, state.enemies[0]!)?.value).toBe(4);
    state = act(act(act(state)));
    expect(state.enemies).toHaveLength(1);
    expect(act(state).enemies).toHaveLength(2);
  });

  it("the Golem shields the others, not itself twice", () => {
    const start = fight(
      ["paper_golem", "quill_sprite", "quill_sprite"],
      2,
      "Paper Shield"
    );
    const golem = start.enemies[0]!;
    const def = enemyDefs.get("paper_golem")!.abilities[golem.intentIndex]!;
    expect(getPackIntentExtras(start, golem, def)).toEqual([
      {
        source: "ability",
        othersOnly: true,
        type: "GAIN_BLOCK_ALL_ENEMIES",
        value: 9,
      },
    ]);
    const after = act(start);
    // The Golem gains its own 8, brought to 9 by its extra HP.
    expect(after.enemies.map(({ block }) => block)).toEqual([9, 9, 9]);
    // The screen shows it like any other Block gained.
    expect(
      after.feedback?.events.filter(({ kind }) => kind === "armor").length
    ).toBe(3);
  });

  it("the Shaman gives Strength, the Druid Thorns", () => {
    const shaman = act(fight(["rune_shaman", "einherjar"], 2, "Ice Chant"));
    expect(getBuffStacks(shaman.enemies[1]!.buffs, "STRENGTH")).toBe(2);
    expect(getBuffStacks(shaman.enemies[0]!.buffs, "STRENGTH")).toBe(0);
    const druid = act(
      fight(["druid_apprentice", "amber_hound"], 2, "Bramble Ward")
    );
    expect(getBuffStacks(druid.enemies[1]!.buffs, "THORNS")).toBe(2);
  });

  it("wolves bite harder together, and the forecast says so", () => {
    const three = fight(["winter_wolf", "winter_wolf", "winter_wolf"]);
    expect(getPackHitBonus(three, three.enemies[0]!)).toBe(4);
    const two = {
      ...three,
      enemies: three.enemies.map((e, i) =>
        i === 2 ? { ...e, currentHp: 0 } : e
      ),
    };
    expect(getPackHitBonus(two, two.enemies[0]!)).toBe(2);
    const forecast = (combat: CombatState) =>
      forecastEnemyTurn({
        combat,
        relicIds: [],
        enemyDefs,
        allyDefs: buildAllyDefsMap(),
      }).player.hpLoss;
    const alone = { ...three, difficultyLevel: 0 };
    expect(forecast(three) - forecast(alone)).toBe(12);
  });

  it("Cyclops and Hyenas hit harder on a marked hero", () => {
    const state = fight(["cyclops", "hyena_pack"]);
    const marked = (type: "VULNERABLE" | "POISON") => ({
      ...state,
      player: { ...state.player, buffs: [{ type, stacks: 2, duration: 2 }] },
    });
    const bonus = (combat: CombatState) =>
      combat.enemies.map((enemy) => getPackHitBonus(combat, enemy));
    expect(bonus(state)).toEqual([0, 0]);
    expect(bonus(marked("VULNERABLE"))).toEqual([4, 0]);
    expect(bonus(marked("POISON"))).toEqual([0, 2]);
  });

  it("an Ushabti rises once, while the Priest lives", () => {
    const state = fight(["tomb_priest", "ushabti_servant"]);
    const fell = (combat: CombatState, index: number) => ({
      ...combat,
      enemies: combat.enemies.map((e, i) =>
        i === index ? { ...e, currentHp: 0 } : e
      ),
    });
    const risen = finalizeEnemyRound(fell(state, 1));
    expect(risen.enemies[1]!.currentHp).toBe(
      Math.ceil(state.enemies[1]!.maxHp / 2)
    );
    expect(finalizeEnemyRound(fell(risen, 1)).enemies[1]!.currentHp).toBe(0);
    expect(
      finalizeEnemyRound(fell(fell(state, 1), 0)).enemies[1]!.currentHp
    ).toBe(0);
  });

  it("the Priest of obsidian sacrifices a Cultist once badly hurt", () => {
    const state = fight(["obsidian_priest", "flayed_cultist"], 2, "Sun Guard");
    expect(act(state).enemies[1]!.currentHp).toBeGreaterThan(0);
    const hurt = {
      ...state,
      enemies: state.enemies.map((e, i) =>
        i === 0 ? { ...e, currentHp: 5 } : e
      ),
    };
    // Announced this turn, with the HP it will really get back.
    const priest = hurt.enemies[0]!;
    const guard = enemyDefs
      .get("obsidian_priest")!
      .abilities.find((a) => a.name === "Sun Guard")!;
    expect(getPackIntentExtras(state, state.enemies[0]!, guard)).toEqual([]);
    expect(getPackIntentExtras(hurt, priest, guard)).toEqual([
      {
        source: "ability",
        type: "SACRIFICE_ENEMY",
        enemyId: "flayed_cultist",
        heal: Math.min(hurt.enemies[1]!.currentHp, priest.maxHp - 5),
        value: 2,
      },
    ]);
    const after = act(hurt);
    expect(after.enemies[1]!.currentHp).toBe(0);
    expect(after.enemies[0]!.currentHp).toBe(
      Math.min(hurt.enemies[0]!.maxHp, 5 + hurt.enemies[1]!.currentHp)
    );
    expect(getBuffStacks(after.enemies[0]!.buffs, "STRENGTH")).toBe(2);
  });

  it("the Scribe's ritual calls a Deep One on its third action", () => {
    let state = fight(["cultist_scribe"]);
    state = act(act(state));
    expect(getPackRule(state, state.enemies[0]!)?.value).toBe(1);
    expect(state.enemies).toHaveLength(1);
    state = act(state);
    expect(state.enemies.map((e) => e.definitionId)).toEqual([
      "cultist_scribe",
      "deep_one",
    ]);
    expect(act(state).enemies).toHaveLength(2);
  });
});

describe("where groups appear", () => {
  /** Rooms holding the whole group of their realm, realm by realm. */
  const wholeGroups = (level: number, groups: typeof PACKS) =>
    Object.entries(groups).map(([biome, ids]) => {
      const rooms = Array.from({ length: 6 }, (_, seed) =>
        generateFloorMap(
          3,
          createRNG(`${biome}-${seed}`),
          biome as BiomeType,
          null,
          level
        ).flat()
      ).flat();
      return rooms.filter(({ enemyIds = [] }) => {
        expect(enemyIds.length).toBeLessThanOrEqual(4);
        const left = [...enemyIds];
        return ids.every((id) => {
          const at = left.indexOf(id);
          if (at >= 0) left.splice(at, 1);
          return at >= 0;
        });
      }).length;
    });
  const total = (counts: number[]) => counts.reduce((sum, n) => sum + n, 0);

  it("whole groups are mostly from D2 on, and in every realm", () => {
    const [d1, d2] = [wholeGroups(1, PACKS), wholeGroups(2, PACKS)];
    expect(total(d2)).toBeGreaterThan(2 * total(d1));
    for (const count of d2) expect(count).toBeGreaterThan(2);
  });

  it("duos are in every realm in D1, more than by chance in D0", () => {
    const [d0, d1] = [wholeGroups(0, DUOS), wholeGroups(1, DUOS)];
    expect(total(d1)).toBeGreaterThan(1.5 * total(d0));
    for (const count of d1) expect(count).toBeGreaterThan(2);
  });

  it("a duo is the group of D2 with a single companion", () => {
    for (const [biome, duo] of Object.entries(DUOS)) {
      const left = [...PACKS[biome as BiomeType]!];
      for (const id of duo) {
        expect(left, `${biome}: ${id}`).toContain(id);
        left.splice(left.indexOf(id), 1);
      }
    }
  });
});
