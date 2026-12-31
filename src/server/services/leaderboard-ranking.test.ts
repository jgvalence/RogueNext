import { describe, expect, it } from "vitest";
import {
  compareProgression,
  type RankedProgression,
} from "./leaderboard-ranking";

const player = (
  userId: string,
  stats: Partial<RankedProgression> = {}
): RankedProgression => ({
  userId,
  wonRuns: 0,
  highestDifficulty: null,
  bestInfiniteFloor: 0,
  infiniteDifficulty: null,
  bestTimeAtHighestDifficultyMs: null,
  ...stats,
});

describe("progression ranking", () => {
  it("puts difficulty before the floors of Infinite mode", () => {
    const inOrder = [
      player("d5, floor 5", {
        highestDifficulty: 5,
        infiniteDifficulty: 5,
        bestInfiniteFloor: 5,
      }),
      player("d5, floor 4", {
        highestDifficulty: 5,
        infiniteDifficulty: 5,
        bestInfiniteFloor: 4,
        wonRuns: 40,
      }),
      player("d5, infinite in d1", {
        highestDifficulty: 5,
        infiniteDifficulty: 1,
        bestInfiniteFloor: 8,
      }),
      player("d5, former record", {
        highestDifficulty: 5,
        bestInfiniteFloor: 9,
      }),
      player("d5, 12 wins", { highestDifficulty: 5, wonRuns: 12 }),
      // Lost before floor 4: worth no more than no endless run at all.
      player("d5, 11 wins", {
        highestDifficulty: 5,
        wonRuns: 11,
        bestInfiniteFloor: 3,
      }),
      player("d5, 10 wins, timed", {
        highestDifficulty: 5,
        wonRuns: 10,
        bestTimeAtHighestDifficultyMs: 60_000,
      }),
      player("d5, 10 wins", { highestDifficulty: 5, wonRuns: 10 }),
      player("d0, floor 9", {
        highestDifficulty: 0,
        infiniteDifficulty: 0,
        bestInfiniteFloor: 9,
        wonRuns: 99,
      }),
      player("no win"),
    ];
    expect([...inOrder].reverse().sort(compareProgression)).toEqual(inOrder);
  });
});
