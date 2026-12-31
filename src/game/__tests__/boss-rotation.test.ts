import { describe, expect, it } from "vitest";
import { enemyDefinitions } from "../data/enemies";
import { advanceFloor, generateFloorMap } from "../engine/run";
import { createRNG } from "../engine/rng";
import type { BiomeType } from "../schemas/enums";
import type { RunState } from "../schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";

const bosses = enemyDefinitions
  .filter(
    (enemy) =>
      enemy.isBoss && enemy.biome === "LIBRARY" && !enemy.isScriptedOnly
  )
  .map((enemy) => enemy.id);

describe("bosses from one floor to the next", () => {
  it("never repeats the boss just beaten", () => {
    expect(bosses.length).toBeGreaterThan(1);
    const seen = new Set<string>();
    for (let seed = 0; seed < 12; seed += 1) {
      const map = generateFloorMap(1, createRNG(`one-${seed}`), "LIBRARY");
      const first = map.at(-1)![0]!.enemyIds![0]!;
      const run = makeTestRunState({
        floor: 1,
        currentRoom: map.length - 1,
        map,
      });
      const next = advanceFloor(run, "LIBRARY", createRNG(`two-${seed}`));
      const second = next.map.at(-1)![0]!.enemyIds![0]!;
      expect(bosses).toContain(second);
      expect(second).not.toBe(first);
      seen.add(first);
    }
    expect(seen.size).toBe(bosses.length);
  });

  const bossOf = (run: RunState) => run.map.at(-1)![0]!.enemyIds![0]!;
  /** The bosses of a run walking through these biomes. */
  const walk = (biomes: BiomeType[], seed: number, forget = false) => {
    let run = makeTestRunState({
      floor: 1,
      currentRoom: 0,
      combat: null,
      map: generateFloorMap(1, createRNG(`start-${seed}`), biomes[0]!),
    });
    const met: string[] = [];
    for (const [index, biome] of biomes.entries()) {
      run = advanceFloor(run, biome, createRNG(`${seed}-${index}`));
      if (forget) run = { ...run, metBossIds: undefined };
      met.push(bossOf(run));
      run = { ...run, currentRoom: run.map.length - 1 };
    }
    expect(run.floor).toBe(biomes.length);
    return met;
  };

  it("never repeats a boss when a biome comes back on the third floor", () => {
    for (const biome of ["LIBRARY", "VIKING", "GREEK", "RUSSIAN"] as const)
      for (let seed = 0; seed < 20; seed += 1)
        expect(new Set(walk([biome, "EGYPTIAN", biome], seed)).size).toBe(3);
  });

  it("still opens every floor of a run saved before the rule", () => {
    const repeats = Array.from({ length: 40 }, (_, seed) =>
      walk(["LIBRARY", "EGYPTIAN", "LIBRARY"], seed, true)
    ).filter(([first, , third]) => first === third);
    expect(repeats.length).toBeGreaterThan(0);
  });

  it("alternates the bosses of a biome in an endless run", () => {
    const biomes = Array.from({ length: 8 }, (_, floor) =>
      floor % 2 === 0 ? ("LIBRARY" as const) : ("EGYPTIAN" as const)
    );
    for (let seed = 0; seed < 10; seed += 1) {
      const library = walk(biomes, seed).filter((_, floor) => floor % 2 === 0);
      for (const [index, boss] of library.slice(1).entries())
        expect(boss).not.toBe(library[index]);
    }
  });
});
