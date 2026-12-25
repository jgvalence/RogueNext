import { describe, expect, it } from "vitest";
import { enemyDefinitions } from "../data/enemies";
import { advanceFloor, generateFloorMap } from "../engine/run";
import { createRNG } from "../engine/rng";
import { makeTestRunState } from "@/test/factories/game-state";

const bosses = enemyDefinitions
  .filter((enemy) => enemy.isBoss && enemy.biome === "LIBRARY")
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
});
