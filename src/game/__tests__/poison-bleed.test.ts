import { describe, expect, it } from "vitest";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { applyBuff } from "../engine/buffs";
import { initCombat } from "../engine/combat";
import { resolveEffect } from "../engine/effects";
import { finalizeEnemyRound } from "../engine/enemies";
import { usableItemDefinitions } from "../engine/items";
import { applyRelicsOnTurnStart } from "../engine/relics";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import type { BuffType } from "../schemas/enums";
import { makeTestRunState } from "@/test/factories/game-state";

const enemyDefs = buildEnemyDefsMap();

function fight(): CombatState {
  const state = initCombat(
    makeTestRunState(),
    ["lamia", "lamia"],
    enemyDefs,
    buildAllyDefsMap(),
    buildCardDefsMap(),
    createRNG("dot")
  );
  return {
    ...state,
    enemies: state.enemies.map((e) => ({ ...e, currentHp: 500, block: 50 })),
  };
}

/** Damage taken at the end of each turn, applying `plan[turn]` beforehand. */
function losses(
  plan: Record<number, [BuffType, number, number?][]>,
  turns: number
): number[] {
  let state = fight();
  return Array.from({ length: turns }, (_, i) => {
    for (const [type, stacks, duration] of plan[i + 1] ?? [])
      state = {
        ...state,
        enemies: state.enemies.map((e) => ({
          ...e,
          buffs: applyBuff(e.buffs, type, stacks, duration),
        })),
      };
    const before = state.enemies[0]!.currentHp;
    state = finalizeEnemyRound(state);
    return before - state.enemies[0]!.currentHp;
  });
}

describe("poison", () => {
  it("deals its stacks through Block and loses one each turn", () => {
    expect(losses({ 1: [["POISON", 3]], 2: [["POISON", 3]] }, 7)).toEqual([
      3, 5, 4, 3, 2, 1, 0,
    ]);
  });

  it("never wears off by duration, whoever applies it", () => {
    expect(losses({ 1: [["POISON", 5]], 2: [["POISON", 3, 0]] }, 4)).toEqual([
      5, 7, 6, 5,
    ]);
    for (const enemy of enemyDefinitions)
      for (const ability of enemy.abilities)
        for (const effect of ability.effects)
          if (effect.buff === "POISON")
            expect(effect.duration, enemy.id).toBeUndefined();
  });
});

describe("bleed", () => {
  it("adds its stacks and restarts the duration", () => {
    expect(losses({ 1: [["BLEED", 2, 4]], 2: [["BLEED", 3, 4]] }, 6)).toEqual([
      2, 5, 5, 5, 5, 0,
    ]);
  });

  it("lasts 4 turns when the source gives no duration", () => {
    expect(losses({ 1: [["BLEED", 8]] }, 6)).toEqual([8, 8, 8, 8, 0, 0]);
  });

  it("is never shortened by a shorter one", () => {
    expect(losses({ 1: [["BLEED", 5, 5]], 2: [["BLEED", 1, 2]] }, 6)).toEqual([
      5, 6, 6, 6, 6, 0,
    ]);
  });

  it("is kept going by the Crimson Covenant", () => {
    const state = fight();
    const bleeding = {
      ...state,
      turnNumber: 2,
      enemies: state.enemies.map((e) => ({
        ...e,
        buffs: applyBuff([], "BLEED", 5, 1),
      })),
    };
    const next = applyRelicsOnTurnStart(bleeding, ["crimson_covenant"]);
    expect(next.enemies[0]!.buffs).toEqual([
      { type: "BLEED", stacks: 6, duration: 4 },
    ]);
  });

  it("spreads with the time it has left, and nothing else", () => {
    const state = fight();
    const [first, second] = state.enemies;
    const next = resolveEffect(
      {
        ...state,
        enemies: [
          { ...first!, buffs: applyBuff([], "BLEED", 3, 2) },
          { ...second!, buffs: [] },
        ],
      },
      { type: "PROPAGATE_DOT", value: 1 },
      {
        source: "player",
        target: { type: "enemy", instanceId: first!.instanceId },
      },
      createRNG("spread")
    );
    expect(next.enemies[1]!.buffs).toEqual([
      { type: "BLEED", stacks: 3, duration: 2 },
    ]);
  });
});

describe("Weak and Vulnerable", () => {
  it.each(["WEAK", "VULNERABLE"] as const)(
    "%s is never shortened by a new one",
    (type) => {
      const long = applyBuff([], type, 1, 3);
      expect(applyBuff(long, type, 2, 1)).toEqual([
        { type, stacks: 3, duration: 3 },
      ]);
      expect(applyBuff(long, type, 1, 4)[0]!.duration).toBe(4);
      const lasting = applyBuff([], type, 1);
      expect(applyBuff(lasting, type, 1, 2)[0]!.duration).toBeUndefined();
    }
  );

  it("last as long as the potions say", () => {
    for (const potion of usableItemDefinitions)
      for (const effect of potion.effects)
        if (effect.buff === "WEAK" || effect.buff === "VULNERABLE")
          expect(effect.duration, potion.id).toBe(effect.value);
  });
});
