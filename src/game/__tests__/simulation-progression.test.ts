import { describe, expect, it } from "vitest";
import {
  advanceHistory,
  newHistory,
  simulationProgression,
} from "../../../scripts/simulation-progression";
import { histoireDefinitions } from "../data/histoires";

describe("simulation progression", () => {
  it.each([
    ["none", 0],
    ["minimal", 9],
    ["average", 25],
    ["strong", 35],
    ["max", 45],
  ] as const)("uses a valid %s story selection", (preset, count) => {
    const { storyIds } = simulationProgression(preset);
    expect(storyIds).toHaveLength(count);
    const selected = histoireDefinitions.filter((story) =>
      storyIds.includes(story.id)
    );
    expect(selected).toHaveLength(count);
    for (const story of selected) {
      expect(storyIds).toEqual(expect.arrayContaining(story.prerequis));
    }
  });

  it("reports the bonuses used in the D5 reference runs", () => {
    expect(simulationProgression("strong").metaBonuses).toMatchObject({
      extraHp: 15,
      extraDraw: 1,
      extraHandAtStart: 1,
      startingInk: 2,
      extraInkMax: 2,
      firstInkDiscount: 1,
      costlyCardDiscount: 1,
      allyHp: 6,
      startingRegen: 1,
      startingFocus: 1,
      startingStrength: 1,
      healAfterCombatFlat: 4,
      healAfterCombat: 0,
      unlockedPowerSlots: [1, 2],
      survivalOnce: true,
    });
  });

  it("can isolate percentage healing without removing flat healing", () => {
    const full = simulationProgression("max");
    const reduced = simulationProgression("max", "le_chaudron_de_dagda");
    expect(full.metaBonuses.healAfterEliteOrBoss).toBe(10);
    expect(reduced.storyIds).toHaveLength(full.storyIds.length - 1);
    expect(reduced.metaBonuses).toEqual({
      ...full.metaBonuses,
      healAfterEliteOrBoss: 0,
    });
  });

  it("removes dependent stories recursively, only for this simulation", () => {
    const reduced = simulationProgression("max", "livre_des_morts");
    const full = simulationProgression("max");
    expect(
      full.storyIds.filter((id) => !reduced.storyIds.includes(id))
    ).toEqual(
      expect.arrayContaining([
        "livre_des_morts",
        "textes_des_pyramides",
        "le_rituel_du_soleil",
      ])
    );
  });

  it("fails on unknown presets and exclusions outside the selected preset", () => {
    expect(() => simulationProgression("stron")).toThrow("Unknown meta preset");
    expect(() => simulationProgression("none", "hymne_a_re")).toThrow("not in");
    expect(() => simulationProgression("max", "unknown")).toThrow("not in");
  });
});

describe("simulated climb", () => {
  const run = {
    selectedDifficultyLevel: 0,
    status: "VICTORY" as const,
    characterId: "scribe",
    maxGoldReached: 82,
    earnedResources: { PAGES: 9 },
    enemyKillCounts: { paper_golem: 2 },
    cardUnlockProgress: {
      enteredBiomes: { LIBRARY: 1 },
      biomeRunsCompleted: {},
      eliteKillsByBiome: {},
      bossKillsByBiome: {},
      byCharacter: {},
    },
  };

  it("pays the first victory bonus once per hero and records wins by character", () => {
    const d1Run = { ...run, selectedDifficultyLevel: 1 };
    const first = advanceHistory(newHistory(), d1Run);
    expect(first.storyIds).toEqual(["encyclopedie_du_savoir"]);
    // 9 Pages x1.5 = 14, minus the 11 of the first story.
    expect(first.resources.PAGES).toBe(3);
    expect(advanceHistory(first, d1Run).resources.PAGES).toBe(12);
    const second = advanceHistory(first, { ...d1Run, characterId: "griot" });
    expect(second.storyIds).toContain("traite_de_lenergie");
    expect(second.resources.PAGES).toBe(1);
    expect(second.winsByDifficulty).toEqual({ 1: 2 });
    expect(second.characterWinsByDifficulty).toEqual({
      scribe: { 1: 1 },
      griot: { 1: 1 },
    });
    expect(first.characterWinsByDifficulty).toEqual({ scribe: { 1: 1 } });
  });

  it("gives no first-victory bonus at D0", () => {
    const first = advanceHistory(newHistory(), run);
    expect(first.storyIds).toEqual([]);
    expect(first.resources.PAGES).toBe(9);
    expect(first.winsByDifficulty).toEqual({ 0: 1 });
  });

  it("keeps card, relic and resource progress on defeat without unlocking a difficulty", () => {
    const next = advanceHistory(newHistory(), { ...run, status: "DEFEAT" });
    expect(next).toMatchObject({
      totalRuns: 1,
      wonRuns: 0,
      storyIds: [],
      resources: { PAGES: 9 },
      bestGoldInSingleRun: 82,
      enemyKillCounts: run.enemyKillCounts,
      cardUnlockProgress: run.cardUnlockProgress,
    });
    expect(next.characterWinsByDifficulty).toEqual({});
    expect(next.winsByDifficulty).toEqual({});
    expect(() =>
      advanceHistory(next, { ...run, status: "IN_PROGRESS" })
    ).toThrow("unfinished");
  });
});
