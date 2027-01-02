// @vitest-environment node
import type { Run } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { getLeaderboardAction } from "@/server/actions/progression";
import { syncRunEndProgression } from "./run/run-progression-sync.service";

const db = vi.hoisted(() => ({ accounts: vi.fn(), history: vi.fn() }));
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    userProgression: { findMany: db.accounts },
    runSummary: { groupBy: db.history },
  },
}));
vi.mock("@/lib/auth/helpers", () => ({
  requireAuth: vi.fn(),
  requireAdmin: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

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
});

describe("the current and the former ranking", () => {
  const account = (
    userId: string,
    winsByDifficulty: Record<string, number>,
    bestTimeByDifficultyMs: Record<string, number> = {},
    resources: Record<string, number> = {}
  ) => ({
    userId,
    winsByDifficulty,
    bestTimeByDifficultyMs,
    resources,
    user: { name: userId },
  });
  const wins = (userId: string, difficultyLevel: number, count: number) => ({
    userId,
    difficultyLevel,
    _count: { id: count },
  });
  const read = async (
    input: Parameters<typeof getLeaderboardAction>[0]
  ): Promise<string[]> => {
    const result = await getLeaderboardAction(input);
    if (!result.success) throw new Error(result.error.message);
    return result.data.leaderboard.map(
      (entry) =>
        `#${entry.rank} ${entry.userId} D${entry.highestDifficulty} ${entry.winsAtHighestDifficulty}/${entry.wonRuns}`
    );
  };

  beforeEach(() => {
    db.accounts.mockResolvedValue([
      account("former", { "0": 2, "1": 1 }, { "1": 900_000 }),
      account("both", { "0": 50, "2": 4 }, { "2": 800_000, "8:2": 700_000 }),
      account("steady", { "2": 3 }, { "8:2": 600_000 }),
      account("forger", { "0": 1, "5": 1 }, { "8:0": 950_000 }),
      account("removed", { "5": 9 }, {}, { __RANKING_EXCLUDED: 1 }),
      account("beaten", {}),
    ]);
    db.history.mockImplementation(({ where }: { where: object }) =>
      Promise.resolve(
        "analytics" in where
          ? [wins("forger", 5, 1)]
          : [
              wins("both", 0, 50),
              wins("both", 2, 1),
              wins("steady", 2, 3),
              wins("forger", 0, 1),
              wins("forger", 5, 1),
              wins("removed", 5, 9),
            ]
      )
    );
  });

  it("ranks the wins of today's floors, best difficulty first", async () => {
    expect(await read({})).toEqual([
      "#1 steady D2 3/3",
      "#2 both D2 1/51",
      "#3 forger D0 1/1",
    ]);
  });

  it("keeps the wins of before in their own ranking, and only them", async () => {
    expect(await read({ floorLength: 16 })).toEqual([
      "#1 both D2 3/3",
      "#2 former D1 1/3",
    ]);
  });

  it("ranks the times of each on their own", async () => {
    expect(await read({ sort: "victory_time" })).toEqual([
      "#1 steady D2 3/3",
      "#2 both D2 1/51",
      "#3 forger D0 1/1",
    ]);
    expect(await read({ sort: "victory_time", floorLength: 16 })).toEqual([
      "#1 both D2 3/3",
      "#2 former D1 1/3",
    ]);
  });
});
