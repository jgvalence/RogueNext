import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { applyBuff, getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import { checkCombatEnd, initCombat } from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getCombatUnlocks } from "../engine/combat-unlocks";
import { getEnemyIntentAbilityExtraEffects } from "../engine/enemy-intent-preview";
import {
  getLateHitBonus,
  getLateRule,
  registerBinderInkSpent,
} from "../engine/late-enemies";
import { endPlayerTurn } from "../engine/combat";
import { forecastEnemyTurn } from "../engine/enemy-turn-forecast";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { lateEnemyDefinitions } from "../data/late-enemies";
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
  it("the Valravn feeds once on each other enemy that falls", () => {
    const start = fight(["draugr", "valravn", "draugr"]);
    const [first, valravn] = start.enemies;
    first!.currentHp = 1;
    valravn!.currentHp = 5;
    const heal = Math.ceil(valravn!.maxHp / 4);
    const after = play(start, "strike");
    expect(after.enemies[1]!.currentHp).toBe(5 + heal);
    expect(getBuffStacks(after.enemies[1]!.buffs, "STRENGTH")).toBe(2);
    // Nobody else fell since: it does not feed again.
    const later = play(
      {
        ...after,
        enemies: [after.enemies[2]!, after.enemies[1]!, after.enemies[0]!],
      },
      "defend"
    );
    expect(later.enemies[1]!.currentHp).toBe(5 + heal);
    expect(getBuffStacks(later.enemies[1]!.buffs, "STRENGTH")).toBe(2);
  });
  it("Arachne's Daughter weaves 3 Block from the third card on, 9 at most", () => {
    let state = fight(["arachne_daughter"]);
    const blocks: number[] = [];
    for (let i = 0; i < 6; i++) {
      state = play(state, "defend");
      blocks.push(state.enemies[0]!.block);
    }
    expect(blocks).toEqual([0, 0, 3, 6, 9, 9]);
    // A new turn starts from the first card again.
    state = play({ ...state, turnNumber: state.turnNumber + 1 }, "defend");
    expect(state.enemies[0]!.block).toBe(9);
  });
  it("the Whisperer hits harder for each card kept, 6 at most", () => {
    const hand = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        instanceId: `c${i}`,
        definitionId: "strike",
        upgraded: false,
      }));
    const start = fight(["abyssal_whisperer"]);
    const lost = (n: number) => {
      const state = { ...start, hand: hand(n) };
      const ended = endPlayerTurn(state);
      expect(ended.hand).toHaveLength(0);
      // What the card shows during the turn is what the blow deals after it.
      expect(getLateHitBonus(ended, ended.enemies[0]!)).toBe(
        getLateHitBonus(state, state.enemies[0]!)
      );
      return ended.player.currentHp - act(ended).player.currentHp;
    };
    expect([lost(1), lost(2), lost(5)].map((n) => n - lost(0))).toEqual([
      2, 4, 6,
    ]);
  });
  it("the Sun Bearer rises on its turn, unless it was hurt enough", () => {
    const start = fight(["sun_bearer"]);
    const extras = (state: CombatState) =>
      getEnemyIntentAbilityExtraEffects(
        state,
        state.enemies[0]!,
        enemyDefs.get("sun_bearer")!.abilities[0]!
      );
    const strength = (state: CombatState) =>
      getBuffStacks(state.enemies[0]!.buffs, "STRENGTH");
    const hurt = (state: CombatState, amount: number): CombatState => ({
      ...state,
      enemies: state.enemies.map((e) => ({
        ...e,
        currentHp: e.currentHp - amount,
      })),
    });
    const needed = Math.ceil(start.enemies[0]!.maxHp / 5);
    expect(getLateRule(start.enemies[0]!)).toMatchObject({
      value: needed,
      max: needed,
    });
    expect(extras(start)).toHaveLength(1);
    const risen = act(hurt(start, needed - 1));
    expect(strength(risen)).toBe(2);
    // The count starts again from its own turn.
    expect(extras(hurt(risen, needed - 1))).toHaveLength(1);
    const kept = hurt(risen, needed);
    expect(extras(kept)).toEqual([]);
    expect(strength(act(kept))).toBe(2);
  });
  it("the Kishi hits harder when no Block is left, whoever broke it", () => {
    const start = fight(["draugr", "kishi"]);
    const lost = (state: CombatState, block: number, index: number) => {
      const before = { ...state, player: { ...state.player, block } };
      return before.player.currentHp - act(before, index).player.currentHp;
    };
    const bare = lost(start, 0, 1);
    expect(bare - (lost(start, 1, 1) + 1)).toBe(5);
    // The Draugr goes through the Block first: the Kishi then sees none.
    const guarded = { ...start, player: { ...start.player, block: 1 } };
    const opened = act(guarded, 0);
    expect(opened.player.block).toBe(0);
    expect(opened.player.currentHp - act(opened, 1).player.currentHp).toBe(
      bare
    );
  });
  it("the damage forecast counts their rules", () => {
    for (const id of ["abyssal_whisperer", "kishi"]) {
      const start = {
        ...fight([id]),
        hand: [{ instanceId: "c", definitionId: "strike", upgraded: false }],
      };
      const forecast = forecastEnemyTurn({
        combat: start,
        enemyDefs,
        allyDefs: buildAllyDefsMap(),
        relicIds: [],
      });
      const ended = endPlayerTurn(start);
      expect(forecast.player.hpLoss, id).toBe(
        ended.player.currentHp - act(ended).player.currentHp
      );
    }
  });
  it("the announced total counts the Block a faster enemy takes from the Kishi", () => {
    const start = fight(["kishi", "draugr"]);
    start.player.block = 5;
    start.enemies = start.enemies.map((e) => ({
      ...e,
      speed: e.definitionId === "kishi" ? 1 : 9,
      intentIndex: 0,
    }));
    const total = (block: number) =>
      computeIncomingDamage(
        { ...start, player: { ...start.player, block } },
        enemyDefs
      ).player.total;
    expect(total(5)).toBe(total(0));
    expect(total(99)).toBeLessThan(total(5));
  });
  it("every one of them has its rule written on it", () => {
    for (const { id, isScriptedOnly } of lateEnemyDefinitions)
      expect(getLateRule(fight([id]).enemies[0]!)?.id, id).toBe(
        isScriptedOnly ? undefined : id
      );
  });
  it("they never show up below D3", () => {
    const late = new Set(lateEnemyDefinitions.map(({ id }) => id));
    const seen = (level: number) => {
      let n = 0;
      for (const biome of new Set(lateEnemyDefinitions.map((e) => e.biome)))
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
