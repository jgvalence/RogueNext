import { CENSOR_ID } from "../data/censor";
import {
  readEncounteredEnemiesFromResources,
  readEnemyKillCountsFromResources,
  writeEncounteredEnemiesToResources,
  writeEnemyKillCountsToResources,
} from "./bestiary";
import { readDeckStyle } from "./elite-rules/the-censor";
import { isInfiniteRunConditionId } from "./run-conditions";
import { getScribeSceneResponse, type ScribeAnswers } from "./scribe-memory";
import type { RunState } from "../schemas/run-state";

/*
 * The last fight stands apart from the expedition: the victory is saved before
 * the door opens, and nothing that happens behind it can take it back.
 */

/**
 * The door is there after each victory, but opens from this difficulty on: the
 * same as the last meetings with the Erased Scribe, who tells who is behind.
 */
export const CENSOR_DOOR_LEVEL = 4;

export type CensorDoor = "NONE" | "CLOSED" | "OPEN";

export function getCensorDoor(
  run: Pick<RunState, "selectedDifficultyLevel" | "selectedRunConditionId">
): CensorDoor {
  if (isInfiniteRunConditionId(run.selectedRunConditionId)) return "NONE";
  return (run.selectedDifficultyLevel ?? 0) >= CENSOR_DOOR_LEVEL
    ? "OPEN"
    : "CLOSED";
}

/** The run as it enters the last room: hero and allies at full HP. */
export function prepareCensorRun(run: RunState): RunState {
  return {
    ...run,
    status: "IN_PROGRESS",
    combat: null,
    currentBiome: "LIBRARY",
    playerCurrentHp: run.playerMaxHp,
    allyCurrentHps: {},
  };
}

/** What he will copy first: the door says so. */
export const getCensorFirstCopy = (run: Pick<RunState, "deck">) =>
  readDeckStyle(run.deck);

const BEST_DIFFICULTY_KEY = "__CENSOR_BEST";

/** Highest difficulty at which this account has beaten him, 0 when never. */
export const readBestCensorDifficulty = (
  resources: Record<string, unknown>
): number => {
  const best = resources[BEST_DIFFICULTY_KEY];
  return typeof best === "number" && best >= CENSOR_DOOR_LEVEL
    ? Math.floor(best)
    : 0;
};

/** What the account keeps of this fight: the meeting, and a victory. */
export function recordCensorFight(
  resources: Record<string, number>,
  won: boolean,
  difficulty: number
): Record<string, number> {
  const met = writeEncounteredEnemiesToResources(resources, {
    ...readEncounteredEnemiesFromResources(resources),
    [CENSOR_ID]: "BOSS",
  });
  if (!won) return met;
  const kills = readEnemyKillCountsFromResources(met);
  return {
    ...writeEnemyKillCountsToResources(met, {
      ...kills,
      [CENSOR_ID]: (kills[CENSOR_ID] ?? 0) + 1,
    }),
    [BEST_DIFFICULTY_KEY]: Math.max(
      readBestCensorDifficulty(resources),
      difficulty
    ),
  };
}

/** How the story ends, from what the hero answered to the Erased Scribe. */
export type CensorEnding = "DEFEND" | "NUANCE" | "ERASE" | "UNKNOWN";

export function getCensorEnding(run: ScribeAnswers): CensorEnding {
  switch (getScribeSceneResponse(run, "scribe_9_the_choice")) {
    case 1:
      return "DEFEND";
    case 0:
      return "NUANCE";
    case -1:
      return "ERASE";
    default:
      return "UNKNOWN";
  }
}
