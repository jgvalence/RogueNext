import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "@/game/data";
import { getCombatUnlocks } from "@/game/engine/combat-unlocks";
import { generateCombatRewards } from "@/game/engine/rewards";
import { createRNG } from "@/game/engine/rng";
import { completeCombat } from "@/game/engine/run";
import type { RunState } from "@/game/schemas/run-state";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";

const BOSS_UNLOCK = "rage_of_ages";

/** A Scribe on a new account. */
function atTheFirstBoss(): RunState {
  const run = makeTestRunState({ characterId: "scribe" });
  const { unlockedCardIds } = getCombatUnlocks(
    run,
    makeTestCombat(),
    allCardDefinitions
  );
  return { ...run, unlockedCardIds, currentRoom: run.map.length - 1 };
}

const wonFight = makeTestCombat({
  phase: "COMBAT_WON",
  encounterContext: { biome: "LIBRARY", bossDefinitionId: "the_archivist" },
});

const bossCards = (unlockedCardIds: string[], seed: string) =>
  generateCombatRewards(
    1,
    7,
    true,
    false,
    1,
    allCardDefinitions,
    createRNG(seed),
    "LIBRARY",
    [],
    unlockedCardIds,
    [],
    0,
    0,
    "the_archivist",
    0,
    0,
    0,
    undefined,
    1,
    false,
    "scribe"
  ).cardChoices;

describe("cards unlocked by the fight just won", () => {
  it("count for the rewards of that same fight, and are recorded with it", () => {
    const state = atTheFirstBoss();
    const unlocks = getCombatUnlocks(state, wonFight, allCardDefinitions);
    expect(state.unlockedCardIds).not.toContain(BOSS_UNLOCK);
    expect(unlocks.unlockedCardIds).toContain(BOSS_UNLOCK);
    expect(
      completeCombat(
        state,
        wonFight,
        0,
        createRNG("end"),
        {},
        allCardDefinitions
      )
    ).toMatchObject(unlocks);

    const offered = new Set(
      Array.from({ length: 20 }, (_, i) =>
        bossCards(unlocks.unlockedCardIds, `seed-${i}`).map((card) => card.id)
      ).flat()
    );
    expect(offered).toContain(BOSS_UNLOCK);
  });

  it("stop with the third floor, where a normal run ends", () => {
    const boss = atTheFirstBoss();
    const enemyIds = wonFight.enemies.map((enemy) => enemy.definitionId);
    const kills = (floor: number) => {
      const run = { ...boss, floor, enemyKillCounts: {} };
      const unlocks = getCombatUnlocks(run, wonFight, allCardDefinitions);
      expect(unlocks.unlockedCardIds.includes(BOSS_UNLOCK)).toBe(floor <= 3);
      return Object.keys(unlocks.enemyKillCounts);
    };
    expect(enemyIds.length).toBeGreaterThan(0);
    expect(kills(3)).toEqual([...new Set(enemyIds)]);
    expect(kills(4)).toEqual([]);
  });

  it("leave a real choice after a boss, even with a single rare card", () => {
    const rares = allCardDefinitions
      .filter((card) => card.rarity === "RARE")
      .map((card) => card.id);
    const [onlyRare, ...otherRares] = atTheFirstBoss().unlockedCardIds.filter(
      (id) => rares.includes(id)
    );
    expect(onlyRare).toBeDefined();
    const unlocked = atTheFirstBoss().unlockedCardIds.filter(
      (id) => !otherRares.includes(id)
    );
    for (let i = 0; i < 40; i++) {
      const cards = bossCards(unlocked, `seed-${i}`);
      expect(new Set(cards.map((card) => card.id)).size).toBe(2);
      expect(cards.map((card) => card.rarity)).toEqual(["RARE", "UNCOMMON"]);
    }
  });
});
