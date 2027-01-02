// @vitest-environment node
import { describe, expect, it } from "vitest";
import { unlockNextDifficultyOnVictory } from "@/game/engine/difficulty";
import type { RunState } from "@/game/schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";
import {
  capEarnedResources,
  findRunDoubts,
  type RunEvidence,
} from "./run-plausibility";

const MINUTE = 60_000;
const STARTED_AT = new Date("2027-01-03T10:00:00Z");

const bossWon = (floor: number): RunState["analytics"]["combats"][number] => ({
  biome: "LIBRARY",
  floor,
  room: 7,
  encounterType: "BOSS",
  enemyIds: ["chapter_guardian"],
  won: true,
  turns: 5,
  hpBefore: 60,
  hpAfter: 40,
  damageTaken: 20,
  inkGenerated: 0,
  inkSpent: 0,
  inkedCardsPlayed: 0,
  inkPowerUses: {},
  cardModePlays: {},
});

/** A won run, as fast as a very good player could be. */
function makeWin(overrides: Partial<RunState> = {}): RunState {
  const run = makeTestRunState({
    status: "VICTORY",
    floor: 3,
    currentRoom: 8,
    selectedDifficultyLevel: 0,
    activePlayMs: 10 * MINUTE,
    gold: 500,
    maxGoldReached: 560,
    playerMaxHp: 125,
  });
  return {
    ...run,
    analytics: { ...run.analytics, combats: [1, 2, 3].map(bossWon) },
    ...overrides,
  };
}

function makeEvidence(
  state: RunState,
  minutes = 10,
  overrides: Partial<RunEvidence> = {}
): RunEvidence {
  return {
    state,
    startedAt: STARTED_AT,
    endedAt: new Date(STARTED_AT.getTime() + minutes * MINUTE),
    accountResources: {},
    ...overrides,
  };
}

describe("doubts about a run", () => {
  it("has none about an honest win, loss or abandon", () => {
    expect(findRunDoubts(makeEvidence(makeWin()), "VICTORY")).toEqual([]);
    const lost = makeTestRunState({ floor: 2, currentRoom: 3 });
    expect(findRunDoubts(makeEvidence(lost, 6), "DEFEAT")).toEqual([]);
    const left = makeTestRunState();
    expect(findRunDoubts(makeEvidence(left, 0), "ABANDONED")).toEqual([]);
  });

  it("goes by the clock of the server, then by the time the run claims", () => {
    expect(findRunDoubts(makeEvidence(makeWin(), 1), "VICTORY")).toEqual([
      "TOO_FAST",
    ]);
    const claimed = makeWin({ activePlayMs: 1000 });
    expect(findRunDoubts(makeEvidence(claimed, 60), "VICTORY")).toEqual([
      "TOO_FAST",
    ]);
  });

  it("wants the last room, and a boss beaten on each floor", () => {
    const skipped = [
      makeWin({ floor: 1 }),
      makeWin({ currentRoom: 2 }),
      makeWin({ analytics: makeTestRunState().analytics }),
      makeWin({ map: [...makeWin().map, ...makeWin().map] }),
    ];
    for (const state of skipped)
      expect(findRunDoubts(makeEvidence(state), "VICTORY")).toEqual([
        "SKIPPED_ROOMS",
      ]);
  });

  it("compares the difficulty with the account, not with the run", () => {
    const state = makeWin({
      selectedDifficultyLevel: 1,
      difficultyMaxByCharacter: { scribe: 5 },
    });
    expect(findRunDoubts(makeEvidence(state), "VICTORY")).toEqual([
      "LOCKED_DIFFICULTY",
    ]);
    const accountResources = unlockNextDifficultyOnVictory({}, 0, "scribe");
    expect(
      findRunDoubts(makeEvidence(state, 10, { accountResources }), "VICTORY")
    ).toEqual([]);
  });

  it("refuses invented numbers", () => {
    const invented: Partial<RunState>[] = [
      { maxGoldReached: 999_999 },
      { playerMaxHp: 50_000 },
      { relicIds: ["ink_well_of_cheats"] },
    ];
    for (const overrides of invented)
      expect(
        findRunDoubts(makeEvidence(makeWin(overrides)), "VICTORY")
      ).toEqual(["IMPOSSIBLE_NUMBERS"]);
  });

  it("only needs time for the floors of an endless run", () => {
    const state = makeTestRunState({
      floor: 9,
      currentRoom: 2,
      selectedRunConditionId: "infinite_mode",
    });
    expect(findRunDoubts(makeEvidence(state, 30), "DEFEAT")).toEqual([]);
    expect(findRunDoubts(makeEvidence(state, 5), "DEFEAT")).toEqual([
      "TOO_FAST",
    ]);
  });

  it("leaves the runs of before alone: their rules were different", () => {
    const startedAt = new Date("2026-12-26T10:00:00Z");
    const evidence = makeEvidence(makeWin({ currentRoom: 2 }), 0, {
      startedAt,
      endedAt: startedAt,
    });
    expect(findRunDoubts(evidence, "VICTORY")).toEqual([]);
    expect(capEarnedResources({ PAGES: 90 }, evidence, false)).toEqual({
      PAGES: 90,
    });
  });
});

describe("resources earned by a run", () => {
  it("gives nothing for a run where no room was played", () => {
    const state = makeTestRunState();
    expect(
      capEarnedResources({ PAGES: 10 }, makeEvidence(state, 60), false)
    ).toEqual({ PAGES: 0 });
  });

  it("gives nothing for rooms that nobody had the time to play", () => {
    const state = makeTestRunState({ currentRoom: 7 });
    expect(
      capEarnedResources({ PAGES: 10 }, makeEvidence(state, 0.1), false)
    ).toEqual({ PAGES: 0 });
  });

  it("brings an invented amount back to what the run could pay", () => {
    const evidence = makeEvidence(makeWin({ floor: 3 }), 20);
    const { PAGES, RUNES } = capEarnedResources(
      { PAGES: 1_000_000, RUNES: 1_000_000 },
      evidence,
      false
    );
    expect(PAGES).toBe(20);
    expect(RUNES).toBe(0);
  });

  it("never pays for more floors than an expedition has", () => {
    const evidence = makeEvidence(makeWin({ floor: 1000 }), 600);
    expect(capEarnedResources({ PAGES: 5000 }, evidence, false)).toEqual({
      PAGES: 20,
    });
  });

  it("keeps an honest amount, and what is not a currency", () => {
    const earned = { PAGES: 6, RUNES: 8, __RUN_CONDITION_CARD__strike: 1 };
    expect(capEarnedResources(earned, makeEvidence(makeWin()), false)).toEqual(
      earned
    );
  });

  it("keeps the Pages given by the guided first fight, once", () => {
    const state = makeTestRunState({ currentRoom: 1 });
    const evidence = makeEvidence(state, 2);
    expect(capEarnedResources({ PAGES: 11 }, evidence, true)).toEqual({
      PAGES: 11,
    });
    expect(
      capEarnedResources({ PAGES: 11 }, evidence, false).PAGES
    ).toBeLessThan(11);
  });
});
