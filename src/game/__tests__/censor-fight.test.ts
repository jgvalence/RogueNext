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
import {
  getKeysAfterVictory,
  getKeysDuringRun,
  readLibraryKeys,
} from "../engine/library-keys";
import { INFINITE_RUN_CONDITION_ID } from "../engine/run-conditions";
import {
  readEncounteredEnemiesFromResources,
  readEnemyKillCountsFromResources,
} from "../engine/bestiary";

describe("the fight behind the last door", () => {
  const door = (
    level: number,
    wins: Record<string, number> = {},
    condition: string | null = null
  ) =>
    getCensorDoor({
      selectedDifficultyLevel: level,
      winsByDifficultySnapshot: wins,
      selectedRunConditionId: condition,
    });

  it("opens with the fifth key, and does not exist in the endless mode", () => {
    expect([0, 1, 3, 4, 5].map((level) => door(level))).toEqual([
      "CLOSED",
      "CLOSED",
      "CLOSED",
      "OPEN",
      "OPEN",
    ]);
    expect(door(4, {}, INFINITE_RUN_CONDITION_ID)).toBe("NONE");
  });

  it("then opens after each victory, whatever the hero and the difficulty", () => {
    const wins = { "0": 2, "1": 1, "2": 1, "3": 1 };
    expect(door(0, wins)).toBe("CLOSED");
    expect([0, 1, 5].map((level) => door(level, { ...wins, "4": 1 }))).toEqual([
      "OPEN",
      "OPEN",
      "OPEN",
    ]);
  });

  it("gives one key for each difficulty won for the first time", () => {
    const won = (level: number, wins: Record<string, number>) => {
      const run = {
        selectedDifficultyLevel: level,
        winsByDifficultySnapshot: wins,
      };
      return [getKeysDuringRun(run), getKeysAfterVictory(run)];
    };
    expect(won(0, {})).toEqual([0, 1]);
    expect(won(0, { "0": 3 })).toEqual([1, 1]);
    expect(won(1, { "0": 3 })).toEqual([1, 2]);
    // Another hero starts again from D0: the keys belong to the account.
    expect(won(0, { "0": 1, "1": 1, "2": 1 })).toEqual([3, 3]);
    expect(won(5, {})).toEqual([5, 5]);
  });

  it("counts the keys of an account that played before they existed", () => {
    expect(readLibraryKeys({}, {})).toBe(0);
    expect(readLibraryKeys({}, { "0": 4, "1": 2 })).toBe(2);
    expect(readLibraryKeys({}, { "5": 1 })).toBe(5);
    const griot = { __RUN_DIFFICULTY_UNLOCKED_MAX_griot: 3 };
    expect(readLibraryKeys(griot, { "0": 1 })).toBe(3);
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
    expect(readBestCensorDifficulty(lost)).toBeNull();

    const won = recordCensorFight(recordCensorFight(lost, true, 5), true, 4);
    // What he becomes in D5 fell once: in D5 only.
    expect(readEnemyKillCountsFromResources(won)).toEqual({
      x: 3,
      the_censor: 2,
      the_misbound: 1,
    });
    expect(readEncounteredEnemiesFromResources(won)).toEqual({
      the_censor: "BOSS",
      the_misbound: "BOSS",
    });
    expect(readBestCensorDifficulty(won)).toBe(5);
    expect(won.PAGES).toBe(12);
    // Beaten in D0 is beaten too.
    expect(readBestCensorDifficulty(recordCensorFight({}, true, 0))).toBe(0);
  });
});
