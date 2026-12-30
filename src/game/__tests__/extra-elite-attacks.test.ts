import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { getEnemyAbilityText } from "@/lib/i18n/enemy-ability-text-resources";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { EXTRA_ELITE_ATTACK_LEVEL } from "../data/signature-attacks";
import type { BuffInstance } from "../schemas/entities";
import { getBuffStacks } from "../engine/buffs";
import { initCombat } from "../engine/combat";
import { executeOneEnemyTurn, getNextIntentIndex } from "../engine/enemies";
import { createRNG } from "../engine/rng";

const defs = buildEnemyDefsMap();
const elites = enemyDefinitions.filter((def) =>
  def.abilities.some(({ minDifficulty }) => minDifficulty !== undefined)
);
const extraOf = (def: (typeof elites)[number]) => def.abilities.length - 1;
const fight = (id: string, difficultyLevel: number) => {
  const combat = initCombat(
    makeTestRunState(),
    [id],
    defs,
    buildAllyDefsMap(),
    buildCardDefsMap(),
    createRNG("extra")
  );
  return {
    ...combat,
    difficultyLevel,
    player: {
      ...combat.player,
      ...makeTestCombat().player,
      currentHp: 60,
      maxHp: 80,
      block: 0,
      buffs: [] as BuffInstance[],
    },
    enemies: [combat.enemies[0]!],
  };
};
/** How often the extra attack is chosen, out of 200 choices. */
const count = (
  def: (typeof elites)[number],
  state: ReturnType<typeof fight>
) => {
  let chosen = 0;
  for (let i = 0; i < 200; i++)
    if (
      getNextIntentIndex(
        state.enemies[0]!,
        def,
        createRNG(`${def.id}${i}`),
        state
      ) === extraOf(def)
    )
      chosen++;
  return chosen;
};

describe("one attack more for some elites, from D4 on", () => {
  it("goes to ten elites of every realm, last of their list", () => {
    expect(elites).toHaveLength(10);
    expect(elites.every(({ isElite }) => isElite)).toBe(true);
    expect(new Set(elites.map(({ biome }) => biome)).size).toBe(9);
    for (const { id, abilities } of elites)
      expect(
        abilities.map(({ minDifficulty }) => minDifficulty),
        id
      ).toEqual([
        ...abilities.slice(1).map(() => undefined),
        EXTRA_ELITE_ATTACK_LEVEL,
      ]);
  });

  it("never comes in D3, and comes in D4", () => {
    for (const def of elites) {
      expect(count(def, fight(def.id, 3)), def.id).toBe(0);
      expect(count(def, fight(def.id, 4)), def.id).toBeGreaterThan(20);
      expect(
        getNextIntentIndex(
          fight(def.id, 3).enemies[0]!,
          { ...def, abilities: def.abilities.slice(-1) },
          createRNG("alone")
        )
      ).toBe(0);
    }
  });

  it("comes more often once its moment has come", () => {
    const hound = defs.get("wild_hunt_hound")!;
    const calm = fight(hound.id, 4);
    const exposed = {
      ...calm,
      player: {
        ...calm.player,
        buffs: [{ type: "VULNERABLE" as const, stacks: 1, duration: 2 }],
      },
    };
    expect(count(hound, exposed)).toBeGreaterThan(1.5 * count(hound, calm));
  });

  it("hurts the hero and serves the enemy as written", () => {
    for (const def of elites) {
      const start = fight(def.id, 4);
      const enemy = {
        ...start.enemies[0]!,
        block: 0,
        currentHp: start.enemies[0]!.maxHp - 20,
        intentIndex: extraOf(def),
      };
      const end = executeOneEnemyTurn(
        { ...start, enemies: [enemy] },
        enemy,
        def,
        createRNG("extra"),
        defs
      );
      const after = end.enemies[0]!;
      const gives = (type: string) =>
        def.abilities.at(-1)!.effects.find((e) => e.type === type)?.value ?? 0;
      expect(end.player.currentHp, def.id).toBeLessThan(60);
      expect(after.currentHp - enemy.currentHp, def.id).toBe(gives("HEAL"));
      expect(after.block, def.id).toBe(gives("BLOCK"));
      expect(getBuffStacks(after.buffs, "STRENGTH"), def.id).toBe(
        gives("APPLY_BUFF")
      );
      expect(end.player.strength, def.id).toBe(start.player.strength);
    }
  });

  it("has a French name", () => {
    for (const { abilities } of elites)
      expect(getEnemyAbilityText("fr", abilities.at(-1)!.name)).toEqual(
        expect.any(String)
      );
  });
});
