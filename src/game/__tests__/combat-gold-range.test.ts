import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "@/game/data";
import {
  generateCombatRewards,
  getCombatGoldRange,
} from "@/game/engine/rewards";
import { createRNG } from "@/game/engine/rng";

const SEEDS = 60;

describe("gold announced on the map", () => {
  it.each([
    { label: "a fight", isBoss: false, isElite: false, enemyCount: 3 },
    { label: "an elite", isBoss: false, isElite: true, enemyCount: 1 },
    { label: "a boss", isBoss: true, isElite: false, enemyCount: 1 },
  ])("is the range $label really pays", ({ isBoss, isElite, enemyCount }) => {
    for (const relicIds of [[], ["gilded_ledger"]]) {
      for (const rewardMultiplier of [1, 1.25]) {
        const range = getCombatGoldRange({
          floor: 2,
          room: 4,
          isBoss,
          isElite,
          enemyCount,
          relicIds,
          rewardMultiplier,
        });
        const paid = Array.from(
          { length: SEEDS },
          (_, i) =>
            generateCombatRewards(
              2,
              4,
              isBoss,
              isElite,
              enemyCount,
              allCardDefinitions,
              createRNG(`gold-${i}`),
              "GREEK",
              relicIds,
              undefined,
              [],
              0,
              0,
              undefined,
              0,
              0,
              0,
              undefined,
              rewardMultiplier
            ).gold
        );
        expect({ min: Math.min(...paid), max: Math.max(...paid) }).toEqual(
          range
        );
      }
    }
  });
});
