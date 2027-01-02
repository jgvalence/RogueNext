import { GAME_CONSTANTS } from "@/game/constants";

/** What the progression ranking reads of a player. */
export interface RankedProgression {
  userId: string;
  wonRuns: number;
  /** Wins at `highestDifficulty` only. */
  winsAtHighestDifficulty: number;
  /** Highest difficulty beaten, in a normal run or on the way to floor 4. */
  highestDifficulty: number | null;
  bestInfiniteFloor: number;
  /** Null for the records of before the difficulty was kept with them. */
  infiniteDifficulty: number | null;
  bestTimeAtHighestDifficultyMs: number | null;
}

/** Up to the last floor of a normal run, an endless one has proven nothing. */
const getInfiniteDepth = ({ bestInfiniteFloor }: RankedProgression): number =>
  bestInfiniteFloor > GAME_CONSTANTS.MAX_FLOORS ? bestInfiniteFloor : 0;

/** Nobody has a rank before a win, or a floor beyond a normal run. */
export const hasRank = (player: RankedProgression): boolean =>
  player.highestDifficulty !== null || getInfiniteDepth(player) > 0;

/** Best player first. Difficulty comes first: easy wins are no shortcut. */
export function compareProgression(
  a: RankedProgression,
  b: RankedProgression
): number {
  return (
    (b.highestDifficulty ?? -1) - (a.highestDifficulty ?? -1) ||
    (b.infiniteDifficulty ?? -1) - (a.infiniteDifficulty ?? -1) ||
    getInfiniteDepth(b) - getInfiniteDepth(a) ||
    b.winsAtHighestDifficulty - a.winsAtHighestDifficulty ||
    b.wonRuns - a.wonRuns ||
    (a.bestTimeAtHighestDifficultyMs ?? Number.MAX_SAFE_INTEGER) -
      (b.bestTimeAtHighestDifficultyMs ?? Number.MAX_SAFE_INTEGER) ||
    a.userId.localeCompare(b.userId)
  );
}
