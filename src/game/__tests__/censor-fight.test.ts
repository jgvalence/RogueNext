// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import {
  getCensorDoor,
  getCensorEnding,
  prepareCensorRun,
  readBestCensorDifficulty,
  recordCensorFight,
} from "../engine/censor-fight";
import { INFINITE_RUN_CONDITION_ID } from "../engine/run-conditions";
import {
  readEncounteredEnemiesFromResources,
  readEnemyKillCountsFromResources,
} from "../engine/bestiary";

describe("the fight behind the last door", () => {
  it("opens from D4 on, and does not exist in the endless mode", () => {
    const door = (level: number, condition: string | null = null) =>
      getCensorDoor({
        selectedDifficultyLevel: level,
        selectedRunConditionId: condition,
      });
    expect([0, 1, 3, 4, 5].map((level) => door(level))).toEqual([
      "CLOSED",
      "CLOSED",
      "CLOSED",
      "OPEN",
      "OPEN",
    ]);
    expect(door(4, INFINITE_RUN_CONDITION_ID)).toBe("NONE");
  });

  it("starts at full HP, allies included, and leaves the run as it was", () => {
    const run = makeTestRunState({
      status: "VICTORY",
      playerCurrentHp: 7,
      playerMaxHp: 84,
      allyCurrentHps: { scribe_apprentice: 2 },
    });
    const before = structuredClone(run);
    expect(prepareCensorRun(run)).toMatchObject({
      playerCurrentHp: 84,
      allyCurrentHps: {},
      combat: null,
      deck: run.deck,
      relicIds: run.relicIds,
    });
    expect(run).toEqual(before);
  });

  it("ends the story by what the hero answered, in this run or before", () => {
    const answered = (response: number) => ({
      scribe_9_the_choice: response,
    });
    const ending = (run: Parameters<typeof makeTestRunState>[0]) =>
      getCensorEnding(makeTestRunState(run));
    expect(ending({ scribeChoices: answered(1) })).toBe("DEFEND");
    expect(ending({ scribeChoices: answered(0) })).toBe("NUANCE");
    expect(ending({ scribeMemory: answered(-1) })).toBe("ERASE");
    expect(ending({})).toBe("UNKNOWN");
  });

  it("keeps the meeting, the victories and the best difficulty", () => {
    const lost = recordCensorFight({ PAGES: 12, "enemyKills.x": 3 }, false, 4);
    expect(readEncounteredEnemiesFromResources(lost)).toEqual({
      the_censor: "BOSS",
    });
    expect(readEnemyKillCountsFromResources(lost)).toEqual({ x: 3 });
    expect(readBestCensorDifficulty(lost)).toBe(0);

    const won = recordCensorFight(recordCensorFight(lost, true, 5), true, 4);
    expect(readEnemyKillCountsFromResources(won)).toEqual({
      x: 3,
      the_censor: 2,
    });
    expect(readBestCensorDifficulty(won)).toBe(5);
    expect(won.PAGES).toBe(12);
  });
});
