import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { applyBuff, getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import { checkCombatEnd, initCombat } from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getCombatUnlocks } from "../engine/combat-unlocks";
import { getEnemyIntentAbilityExtraEffects } from "../engine/enemy-intent-preview";
import { getLateRule, registerBinderInkSpent } from "../engine/late-enemies";
import { generateFloorMap } from "../engine/run";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();
const rng = () => createRNG("late");
function fight(ids: string[]): CombatState {
  const combat = initCombat(
    makeTestRunState({ floor: 2, selectedDifficultyLevel: 3 }),
    ids,
    enemyDefs,
    buildAllyDefsMap(),
    cardDefs,
    rng()
  );
  return {
    ...combat,
    player: { ...makeTestCombat().player, energyCurrent: 9 },
    allies: [],
    enemies: combat.enemies.map((e) => ({ ...e, mechanicFlags: {} })),
  };
}
const play = (state: CombatState, id: string) => {
  const instanceId = "h-" + id;
  return playCard(
    { ...state, hand: [{ instanceId, definitionId: id, upgraded: false }] },
    instanceId,
    state.enemies[0]!.instanceId,
    false,
    cardDefs,
    rng()
  );
};

describe("enemies of D3 and above", () => {
  it("the Matryoshka frees two small ones, one when the line is full", () => {
    const start = fight(["iron_matryoshka"]);
    start.enemies[0]!.currentHp = 1;
    const after = play(start, "strike");
    expect(after.enemies.map((e) => e.definitionId)).toEqual([
      "small_matryoshka",
      "small_matryoshka",
    ]);
    expect(checkCombatEnd(after).phase).not.toBe("COMBAT_WON");
    const full = fight([
      "iron_matryoshka",
      "winter_wolf",
      "winter_wolf",
      "winter_wolf",
    ]);
    full.enemies[0]!.currentHp = 1;
    expect(play(full, "strike").enemies).toHaveLength(4);
  });
  it("a broken Matryoshka counts once in the Bestiary, its dolls never", () => {
    const start = fight(["iron_matryoshka", "winter_wolf"]);
    start.enemies[0]!.currentHp = 1;
    const { enemyKillCounts } = getCombatUnlocks(
      makeTestRunState({ enemyKillCounts: { iron_matryoshka: 2 } }),
      play(start, "strike"),
      [...cardDefs.values()]
    );
    expect(enemyKillCounts).toEqual({ iron_matryoshka: 3, winter_wolf: 1 });
  });
  it("each has its rule written on it, and its dolls have none", () => {
    const state = fight(["embalmer", "iron_matryoshka", "changeling"]);
    expect(state.enemies.map((e) => getLateRule(e)?.id)).toEqual([
      "embalmer",
      "iron_matryoshka",
      "changeling",
    ]);
    const doll = Math.ceil(state.enemies[1]!.maxHp / 3);
    expect(getLateRule(state.enemies[1]!)?.value).toBe(doll);
    const broken = {
      ...state.enemies[1]!,
      definitionId: "small_matryoshka",
    };
    expect(getLateRule(broken)).toBeNull();
  });
  it("the Changeling follows the last card, whatever it had announced", () => {
    let state = fight(["changeling"]);
    state = play(state, "defend");
    expect(state.enemies[0]!.intentIndex).toBe(1);
    state = play(state, "strike");
    expect(state.enemies[0]!.intentIndex).toBe(0);
  });
  it("the Embalmer turns the Poison of another enemy into Block, 12 at most", () => {
    const start = fight(["embalmer", "ushabti_servant"]);
    start.enemies[0]!.intentIndex = 2;
    const announced = () =>
      getEnemyIntentAbilityExtraEffects(
        start,
        start.enemies[0]!,
        enemyDefs.get("embalmer")!.abilities[2]!
      );
    expect(announced()).toEqual([]);
    start.enemies[1]!.buffs = applyBuff([], "POISON", 20);
    expect(announced()).toEqual([
      {
        source: "ability",
        type: "EMBALM_ENEMY",
        enemyId: "ushabti_servant",
        value: 12,
      },
    ]);
    const after = executeOneEnemyTurn(
      start,
      start.enemies[0]!,
      enemyDefs.get("embalmer")!,
      rng(),
      enemyDefs
    );
    expect(getBuffStacks(after.enemies[1]!.buffs, "POISON")).toBe(0);
    expect(after.enemies[1]!.block).toBe(12);
  });
  it("the Bookbinder gains 3 Block per Ink, 9 per turn", () => {
    let state = fight(["bookbinder"]);
    state = registerBinderInkSpent(state, 2);
    expect(state.enemies[0]!.block).toBe(6);
    state = registerBinderInkSpent(state, 3);
    expect(state.enemies[0]!.block).toBe(9);
    state = registerBinderInkSpent(
      { ...state, turnNumber: state.turnNumber + 1 },
      1
    );
    expect(state.enemies[0]!.block).toBe(12);
  });
  it("they never show up below D3", () => {
    const late = new Set([
      "embalmer",
      "iron_matryoshka",
      "small_matryoshka",
      "changeling",
      "bookbinder",
    ]);
    const seen = (level: number) => {
      let n = 0;
      for (const biome of ["LIBRARY", "EGYPTIAN", "CELTIC", "RUSSIAN"] as const)
        for (let i = 0; i < 25; i++)
          for (const room of generateFloorMap(
            2,
            createRNG(`${level}${biome}${i}`),
            biome,
            null,
            level
          ))
            for (const choice of room)
              for (const id of choice.enemyIds ?? []) {
                if (late.has(id)) n++;
                expect(id).not.toBe("small_matryoshka");
              }
      return n;
    };
    expect(seen(2)).toBe(0);
    expect(seen(3)).toBeGreaterThan(20);
  });
});
