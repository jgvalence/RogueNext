// @vitest-environment node
import type { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateBestInfiniteFloor } from "@/game/engine/difficulty";
import { getLeaderboardAction } from "@/server/actions/progression";
import {
  getBestTimes,
  incrementRunStatsInternal,
} from "./progression-stats.service";

const mocks = vi.hoisted(() => ({ findMany: vi.fn(), history: vi.fn() }));
vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    userProgression: { findMany: mocks.findMany },
    runSummary: { groupBy: mocks.history },
  },
}));
vi.mock("@/lib/auth/helpers", () => ({ requireAuth: vi.fn() }));

const MINUTE = 60_000;

/** One account, kept in memory. */
function makeAccount(bestTimeByDifficultyMs: Record<string, number>) {
  let row: Record<string, unknown> = {
    totalRuns: 3,
    wonRuns: 1,
    winsByDifficulty: { "2": 1 },
    bestTimeByDifficultyMs,
  };
  const save = async ({ data }: { data: Record<string, unknown> }) => {
    row = { ...row, ...data };
  };
  const db = {
    userProgression: {
      findUnique: async () => row,
      upsert: ({ update }: { update: Record<string, unknown> }) =>
        save({ data: update }),
      update: save,
    },
  } as unknown as Prisma.TransactionClient;
  return {
    win: (minutes: number, floorLength: number) =>
      incrementRunStatsInternal(
        "player",
        "VICTORY",
        1,
        { difficultyLevel: 2, runDurationMs: minutes * MINUTE, floorLength },
        db
      ),
    row: () => row,
  };
}

describe("best victory times", () => {
  it("are kept apart for 8-room and 16-room floors", async () => {
    const account = makeAccount({ "2": 45 * MINUTE, "0": 50 * MINUTE });

    await account.win(25, 8);
    await account.win(30, 8);
    const times = account.row().bestTimeByDifficultyMs;
    expect(getBestTimes(times, 8)).toEqual({ "2": 25 * MINUTE });
    expect(getBestTimes(times, 16)).toEqual({
      "0": 50 * MINUTE,
      "2": 45 * MINUTE,
    });

    // A run started before the change still improves its own record.
    await account.win(40, 16);
    const next = account.row().bestTimeByDifficultyMs;
    expect(getBestTimes(next, 8)).toEqual({ "2": 25 * MINUTE });
    expect(getBestTimes(next, 16)).toEqual({
      "0": 50 * MINUTE,
      "2": 40 * MINUTE,
    });
    expect(account.row().winsByDifficulty).toEqual({ "2": 4 });
  });
});

describe("leaderboard by victory time", () => {
  const player = (
    name: string,
    bestTimeByDifficultyMs: Record<string, number>
  ) => ({
    userId: name,
    totalRuns: 1,
    wonRuns: 1,
    resources: {},
    winsByDifficulty: { "2": 1 },
    bestTimeByDifficultyMs,
    user: { name },
  });

  beforeEach(() => {
    mocks.history.mockResolvedValue([]);
    mocks.findMany.mockResolvedValue([
      player("former", { "2": 20 * MINUTE }),
      player("recent", { "8:2": 24 * MINUTE }),
      player("both", { "2": 41 * MINUTE, "8:2": 22 * MINUTE }),
    ]);
  });

  async function rank(floorLength?: 8 | 16) {
    const result = await getLeaderboardAction({
      sort: "victory_time",
      timeDifficulty: 2,
      floorLength,
    });
    if (!result.success) throw new Error(result.error.message);
    return result.data.leaderboard.map((entry) => [
      entry.userId,
      ...entry.bestTimesByDifficulty.map((time) => time.timeMs / MINUTE),
    ]);
  }

  it("ranks 8-room floors by default, without the former times", async () => {
    const expected = [
      ["both", 22],
      ["recent", 24],
    ];
    expect(await rank()).toEqual(expected);
    expect(await rank(8)).toEqual(expected);
  });

  it("still ranks the former 16-room times on their own", async () => {
    expect(await rank(16)).toEqual([
      ["former", 20],
      ["both", 41],
    ]);
  });

  it("gives no rank to players without a time", async () => {
    mocks.findMany.mockResolvedValue([player("former", { "2": 20 * MINUTE })]);
    expect(await rank(8)).toEqual([]);
  });

  it("leaves out the test account, not the players without a username", async () => {
    await rank();
    expect(mocks.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          user: expect.objectContaining({
            OR: [{ username: null }, { username: { notIn: ["ToutDebloque"] } }],
          }),
        }),
      })
    );
  });
});

describe("leaderboard by progression", () => {
  it("counts a difficulty beaten on the way to floor 4 of Infinite mode", async () => {
    const player = (
      name: string,
      wins: Record<string, number>,
      resources: Record<string, number>
    ) => ({
      userId: name,
      totalRuns: 9,
      wonRuns: 1,
      resources,
      winsByDifficulty: wins,
      bestTimeByDifficultyMs: {},
      user: { name },
    });
    mocks.findMany.mockResolvedValue([
      player("d0", { "0": 1 }, updateBestInfiniteFloor({}, 9, 0)),
      player("d4", { "4": 1 }, {}),
      player("d5", { "4": 1 }, updateBestInfiniteFloor({}, 4, 5)),
    ]);
    const win = (userId: string, difficultyLevel: number) => ({
      userId,
      difficultyLevel,
      _count: { id: 1 },
    });
    mocks.history.mockImplementation(async ({ where }: { where: object }) =>
      "analytics" in where ? [] : [win("d0", 0), win("d4", 4), win("d5", 4)]
    );
    const result = await getLeaderboardAction({ sort: "progression" });
    if (!result.success) throw new Error(result.error.message);
    expect(
      result.data.leaderboard.map((entry) => [
        entry.userId,
        entry.highestDifficulty,
        entry.infiniteDifficulty,
        entry.bestInfiniteFloor,
      ])
    ).toEqual([
      ["d5", 5, 5, 4],
      ["d4", 4, null, 0],
      ["d0", 0, 0, 9],
    ]);
  });
});
