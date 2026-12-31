import { CENSOR_ID } from "../data/censor";
import { MISBOUND_ID } from "../data/misbound";
import {
  readEncounteredEnemiesFromResources,
  readEnemyKillCountsFromResources,
  writeEncounteredEnemiesToResources,
  writeEnemyKillCountsToResources,
} from "./bestiary";
import { readDeckStyle } from "./elite-rules/the-censor";
import { MISBOUND_LEVEL } from "./elite-rules/the-misbound";
import { getKeysAfterVictory, LIBRARY_KEY_COUNT } from "./library-keys";
import { isInfiniteRunConditionId } from "./run-conditions";
import { getScribeSceneResponse, type ScribeAnswers } from "./scribe-memory";
import type { RunState } from "../schemas/run-state";

/*
 * The last fight stands apart from the expedition: the victory is saved before
 * the door opens, and nothing that happens behind it can take it back.
 */

export type CensorDoor = "NONE" | "CLOSED" | "OPEN";

/** The door is there after each victory, and opens for good with all the keys. */
export function getCensorDoor(
  run: Pick<RunState, "selectedRunConditionId"> &
    Parameters<typeof getKeysAfterVictory>[0]
): CensorDoor {
  if (isInfiniteRunConditionId(run.selectedRunConditionId)) return "NONE";
  return getKeysAfterVictory(run) >= LIBRARY_KEY_COUNT ? "OPEN" : "CLOSED";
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

/** Highest difficulty at which this account has beaten him, null when never. */
export const readBestCensorDifficulty = (
  resources: Record<string, unknown>
): number | null => {
  const best = resources[BEST_DIFFICULTY_KEY];
  return typeof best === "number" && best >= 0 ? Math.floor(best) : null;
};

/** What the account keeps of this fight: the meeting, and a victory. */
export function recordCensorFight(
  resources: Record<string, number>,
  won: boolean,
  difficulty: number
): Record<string, number> {
  // Winning in D5 means beating what he becomes too.
  const fallen = !won
    ? []
    : difficulty >= MISBOUND_LEVEL
      ? [CENSOR_ID, MISBOUND_ID]
      : [CENSOR_ID];
  const met = writeEncounteredEnemiesToResources(resources, {
    ...readEncounteredEnemiesFromResources(resources),
    [CENSOR_ID]: "BOSS",
    ...Object.fromEntries(fallen.map((id) => [id, "BOSS" as const])),
  });
  if (!won) return met;
  const kills = readEnemyKillCountsFromResources(met);
  return {
    ...writeEnemyKillCountsToResources(met, {
      ...kills,
      ...Object.fromEntries(fallen.map((id) => [id, (kills[id] ?? 0) + 1])),
    }),
    [BEST_DIFFICULTY_KEY]: Math.max(
      readBestCensorDifficulty(resources) ?? 0,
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
