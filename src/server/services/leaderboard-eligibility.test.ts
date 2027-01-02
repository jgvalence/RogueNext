// @vitest-environment node
import type { Run } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import {
  countUnverifiedWin,
  keepVerifiedWins,
} from "./leaderboard-eligibility";
import { syncRunEndProgression } from "./run/run-progression-sync.service";

vi.mock("@/lib/db/prisma", () => ({ prisma: {} }));

/** One account, kept in memory. */
function makeDb() {
  const row = {
    resources: {} as Record<string, number>,
    unlockedStoryIds: [] as string[],
    totalRuns: 3,
    wonRuns: 0,
    lostRuns: 0,
    abandonedRuns: 0,
    winsByDifficulty: {} as Record<string, number>,
    bestTimeByDifficultyMs: {} as Record<string, number>,
  };
  const userProgression = {
    findUnique: async () => structuredClone(row),
    upsert: async ({ update }: { update: object }) =>
      void Object.assign(row, update),
    update: async ({ data }: { data: object }) => void Object.assign(row, data),
  };
  return { row, db: { userProgression } as never };
}

const end = (
  db: never,
  overrides: Parameters<typeof makeTestRunState>[0],
  status: "VICTORY" | "DEFEAT" | "ABANDONED"
) =>
  syncRunEndProgression(
    {
      userId: "u",
      status,
      run: {
        createdAt: new Date(Date.now() - 1000),
        state: makeTestRunState(overrides),
      } as unknown as Run,
    },
    db
  );

describe("ranking eligibility", () => {
  it("lets a player keep an impossible win, without ranking it", async () => {
    const { row, db } = makeDb();
    const forged = {
      status: "VICTORY",
      floor: 3,
      currentRoom: 8,
      selectedDifficultyLevel: 5,
      activePlayMs: 1000,
      earnedResources: { PAGES: 1_000_000 },
    } as const;
    vi.setSystemTime(new Date("2027-01-05T10:00:00Z"));
    const doubts = await end(db, forged, "VICTORY");
    vi.useRealTimers();

    expect(doubts).toEqual(["TOO_FAST", "SKIPPED_ROOMS", "LOCKED_DIFFICULTY"]);
    expect(row.wonRuns).toBe(1);
    expect(row.winsByDifficulty).toEqual({ "5": 1 });
    expect(row.bestTimeByDifficultyMs).toEqual({});
    expect(row.resources.PAGES ?? 0).toBeLessThan(5);
    expect(keepVerifiedWins(row, row.resources)).toMatchObject({
      winsByDifficulty: { "5": 0 },
      wonRuns: 0,
      totalRuns: 3,
    });
  });

  it("gives nothing for abandoned runs that were never played", async () => {
    const { row, db } = makeDb();
    vi.setSystemTime(new Date("2027-01-05T10:00:00Z"));
    for (let run = 0; run < 3; run += 1)
      await end(db, { earnedResources: { PAGES: 10 } }, "ABANDONED");
    vi.useRealTimers();
    expect(row.resources.PAGES ?? 0).toBe(0);
  });

  it("does not record floors of Infinite mode nobody had time to climb", async () => {
    const { row, db } = makeDb();
    vi.setSystemTime(new Date("2027-01-05T10:00:00Z"));
    await end(
      db,
      { floor: 40, selectedRunConditionId: "infinite_mode" },
      "DEFEAT"
    );
    vi.useRealTimers();
    expect(Object.values(row.resources)).not.toContain(40);
  });

  it("only takes away the wins that were set aside", () => {
    let resources: Record<string, number> = { PAGES: 4 };
    resources = countUnverifiedWin(resources, 5);
    resources = countUnverifiedWin(resources, 5);
    expect(
      keepVerifiedWins(
        { winsByDifficulty: { "0": 2, "5": 3 }, totalRuns: 9, wonRuns: 5 },
        resources
      )
    ).toEqual({
      winsByDifficulty: { "0": 2, "5": 1 },
      totalRuns: 7,
      wonRuns: 3,
    });
  });
});
