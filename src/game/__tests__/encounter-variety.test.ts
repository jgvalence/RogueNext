import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { GAME_CONSTANTS } from "../constants";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { initCombat } from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { createRNG } from "../engine/rng";
import { generateFloorMap, getBossRoomIndexForMap } from "../engine/run";
import { INFINITE_RUN_CONDITION_ID } from "../engine/run-conditions";
import { RunStateSchema } from "../schemas/run-state";

const defs = buildEnemyDefsMap();
const allies = buildAllyDefsMap();
const cards = buildCardDefsMap();

describe("late normal encounters", () => {
  it.each([4, 5])(
    "mixes strong pairs, trios and full groups in D%i",
    (level) => {
      const sizes = [0, 0, 0, 0, 0];
      for (const biome of GAME_CONSTANTS.AVAILABLE_BIOMES) {
        for (let i = 0; i < 6; i++) {
          const rng = createRNG(`formation-${i}`);
          const map = generateFloorMap(3, rng, biome, null, level);
          const boss = getBossRoomIndexForMap(map);
          for (const room of map.slice(0, boss).flat()) {
            if (room.type !== "COMBAT" || room.isElite) continue;
            const ids = room.enemyIds!;
            sizes[ids.length] = (sizes[ids.length] ?? 0) + 1;
            if (ids.length === 2) {
              expect(ids[0]).not.toBe(ids[1]);
              expect(defs.get(ids[0]!)!.tier).toBe(3);
              expect(defs.get(ids[1]!)!.tier).toBeGreaterThanOrEqual(2);
            }
            if (ids.length === 3) {
              expect(new Set(ids).size).toBeGreaterThan(1);
            }
          }
        }
      }
      const total = sizes.reduce((n, count) => n + count, 0);
      expect(sizes[2]).toBeGreaterThan(0);
      expect(sizes[3]).toBeGreaterThan(0);
      expect(sizes[4]! / total).toBeGreaterThan(0.5);
      expect(sizes[4]! / total).toBeLessThan(0.9);
    }
  );

  it("keeps a deterministic map and boss on a repeated seed", () => {
    const map = () =>
      generateFloorMap(3, createRNG("repeat-group"), "VIKING", null, 5);
    const first = map();
    expect(map()).toEqual(first);
    const boss = first[getBossRoomIndexForMap(first)]![0]!.enemyIds!;
    expect(boss).toHaveLength(1);
    expect(defs.get(boss[0]!)?.isBoss).toBe(true);
  });
});

const group = ["draugr", "frost_troll", "einherjar", "rune_berserker"];

function openFight(ids = group, level = 5, condition: string | null = null) {
  const run = makeTestRunState({
    floor: 3,
    selectedDifficultyLevel: level,
    selectedRunConditionId: condition,
  });
  const combat = initCombat(run, ids, defs, allies, cards, createRNG("intent"));
  return { ...run, combat };
}

describe("staggered opening intents", () => {
  it("keeps the guard visible after a save, then announces the deferred attack", () => {
    const saved = RunStateSchema.parse(JSON.parse(JSON.stringify(openFight())));
    const combat = saved.combat!;
    const guarding = combat.enemies.filter(
      (e) => e.mechanicFlags?.deferredStrike != null
    );
    expect(guarding).toHaveLength(1);
    const guard = guarding[0]!;
    expect(guard.definitionId).toBe("einherjar");
    const def = defs.get(guard.definitionId)!;
    expect(def.abilities[guard.intentIndex]!.effects[0]?.type).toBe("BLOCK");
    // A SUPPORT must honor its displayed guard even after its allies die.
    const alone = { ...combat, enemies: [guard] };
    expect(computeIncomingDamage(alone, defs).player.total).toBe(0);
    const rng = createRNG("follow-up");
    const after = executeOneEnemyTurn(alone, guard, def, rng, defs);
    expect(after.player.currentHp).toBe(alone.player.currentHp);
    expect(after.enemies[0]!.block).toBeGreaterThan(guard.block);
    expect(after.enemies[0]!.intentIndex).toBe(0);
    expect(after.enemies[0]!.mechanicFlags?.deferredStrike).toBeUndefined();
    const predicted = computeIncomingDamage(after, defs).player.hpLoss;
    expect(predicted).toBeGreaterThan(0);
    const hit = executeOneEnemyTurn(after, after.enemies[0]!, def, rng, defs);
    expect(after.player.currentHp - hit.player.currentHp).toBe(predicted);
  });

  it("keeps the opening move when there is already a defender", () => {
    const combat = openFight([
      "wadjet_guardian",
      "tomb_priest",
      "mummy_knight",
      "sand_guardian",
    ]).combat;
    expect(combat.enemies.map((e) => e.intentIndex)).toEqual([0, 0, 0, 0]);
  });

  it("preserves attack-only groups without inventing a guard ability", () => {
    const combat = openFight([
      "hyena_pack",
      "mask_hunter",
      "serpent_oracle",
      "impundulu",
    ]).combat;
    expect(combat.enemies.map((e) => e.intentIndex)).toEqual([0, 0, 0, 0]);
  });

  it("defers the guard itself if the enemy is stunned", () => {
    const { combat } = openFight();
    const enemy = combat.enemies.find(
      (unit) => unit.mechanicFlags?.deferredStrike != null
    )!;
    enemy.buffs = [{ type: "STUN", stacks: 1 }];
    const after = executeOneEnemyTurn(
      combat,
      enemy,
      defs.get(enemy.definitionId)!,
      createRNG("stun"),
      defs
    );
    const skipped = after.enemies.find(
      (e) => e.instanceId === enemy.instanceId
    )!;
    expect(skipped.intentIndex).toBe(enemy.intentIndex);
    expect(skipped.mechanicFlags?.deferredStrike).toBe(0);
    expect(skipped.block).toBe(enemy.block);
  });

  it.each([3, 4])("makes one of %i enemies guard first in D2", (size) => {
    const { combat } = openFight(group.slice(4 - size), 2);
    const guarding = combat.enemies.filter(
      (e) => e.mechanicFlags?.deferredStrike != null
    );
    expect(combat.enemies).toHaveLength(size);
    expect(guarding.map((e) => e.definitionId)).toEqual(["einherjar"]);
  });

  it("leaves lower difficulties, smaller groups, elites and infinite mode alone", () => {
    for (const run of [
      openFight(group, 1),
      openFight(group.slice(0, 3), 3),
      openFight(group.slice(0, 3)),
      openFight(group.slice(1, 3), 2),
      openFight(["tome_colossus", ...group.slice(0, 3)]),
      openFight(group, 5, INFINITE_RUN_CONDITION_ID),
    ]) {
      expect(run.combat.enemies.every((e) => e.intentIndex === 0)).toBe(true);
    }
  });
});
