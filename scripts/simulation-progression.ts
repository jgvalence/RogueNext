import { histoireDefinitions } from "../src/game/data/histoires";
import { computeMetaBonuses } from "../src/game/engine/meta";
import {
  getEarnedResourceMultiplierForRun,
  recordCharacterDifficultyVictory,
} from "../src/game/engine/difficulty";
import { z } from "zod";
import { RunStateSchema, type RunState } from "../src/game/schemas/run-state";

const storyOrder = [...histoireDefinitions].sort((a, b) => a.tier - b.tier);
const presetCounts: Record<string, number> = {
  none: 0,
  minimal: 9,
  average: 25,
  strong: 35,
  max: storyOrder.length,
};

/** Keep a preset attainable even when isolating the impact of a single story. */
export function simulationProgression(
  preset: string,
  withoutStory?: string | null
) {
  if (!Object.hasOwn(presetCounts, preset)) {
    throw new Error(`Unknown meta preset: ${preset}`);
  }
  const stories = new Map(storyOrder.map((story) => [story.id, story]));
  const ids = new Set(
    storyOrder.slice(0, presetCounts[preset]).map((s) => s.id)
  );
  // Set iteration visits prerequisites added during the loop, including nested ones.
  for (const id of ids) {
    for (const prerequisite of stories.get(id)!.prerequis)
      ids.add(prerequisite);
  }

  if (withoutStory != null) {
    if (!ids.has(withoutStory)) {
      throw new Error(`Story ${withoutStory} is not in the ${preset} preset`);
    }
    const removed = new Set([withoutStory]);
    for (const id of removed) {
      ids.delete(id);
      for (const story of storyOrder) {
        if (story.prerequis.includes(id)) removed.add(story.id);
      }
    }
  }

  const storyIds = [...ids];
  return { storyIds, metaBonuses: computeMetaBonuses(storyIds) };
}

const count = z.number().int().nonnegative();
const counts = z.record(z.string(), count);
export const historySchema = z.object({
  totalRuns: count,
  wonRuns: count,
  winsByDifficulty: counts,
  characterWinsByDifficulty: z.record(z.string(), counts),
  bestGoldInSingleRun: count,
  enemyKillCounts: counts,
  cardUnlockProgress: RunStateSchema.shape.cardUnlockProgress.optional(),
  resources: counts,
  storyIds: z.array(
    z.string().refine((id) => storyOrder.some((story) => story.id === id))
  ),
});
export type SimulationHistory = z.infer<typeof historySchema>;

export function newHistory(): SimulationHistory {
  return {
    totalRuns: 0,
    wonRuns: 0,
    winsByDifficulty: {},
    characterWinsByDifficulty: {},
    bestGoldInSingleRun: 0,
    enemyKillCounts: {},
    resources: {},
    storyIds: [],
  };
}

/** Between runs, buy affordable stories by tier and then catalogue order. */
export function advanceHistory(
  previous: SimulationHistory,
  run: Pick<
    RunState,
    | "characterId"
    | "selectedDifficultyLevel"
    | "status"
    | "earnedResources"
    | "maxGoldReached"
    | "enemyKillCounts"
    | "cardUnlockProgress"
  >
): SimulationHistory {
  const level = run.selectedDifficultyLevel;
  if (level == null || (run.status !== "VICTORY" && run.status !== "DEFEAT")) {
    throw new Error("Cannot advance history with an unfinished run");
  }
  const cleared =
    (previous.characterWinsByDifficulty[run.characterId]?.[level] ?? 0) > 0;
  const multiplier = getEarnedResourceMultiplierForRun(
    cleared ? recordCharacterDifficultyVictory({}, run.characterId, level) : {},
    run.characterId,
    level,
    run.status
  );
  const resources = { ...previous.resources };
  for (const [key, amount] of Object.entries(run.earnedResources)) {
    resources[key] = (resources[key] ?? 0) + Math.round(amount * multiplier);
  }
  const stories = new Set(previous.storyIds);
  for (const story of storyOrder) {
    if (
      stories.has(story.id) ||
      !story.prerequis.every((id) => stories.has(id))
    )
      continue;
    const costs = Object.entries(story.cout);
    if (!costs.every(([key, cost]) => (resources[key] ?? 0) >= cost)) continue;
    for (const [key, cost] of costs)
      resources[key] = (resources[key] ?? 0) - cost;
    stories.add(story.id);
  }
  const winsByDifficulty = { ...previous.winsByDifficulty };
  const characterWinsByDifficulty = { ...previous.characterWinsByDifficulty };
  const won = run.status === "VICTORY";
  if (won) {
    winsByDifficulty[level] = (winsByDifficulty[level] ?? 0) + 1;
    const wins = characterWinsByDifficulty[run.characterId] ?? {};
    characterWinsByDifficulty[run.characterId] = {
      ...wins,
      [level]: (wins[level] ?? 0) + 1,
    };
  }
  return {
    totalRuns: previous.totalRuns + 1,
    wonRuns: previous.wonRuns + Number(won),
    winsByDifficulty,
    characterWinsByDifficulty,
    bestGoldInSingleRun: Math.max(
      previous.bestGoldInSingleRun,
      run.maxGoldReached
    ),
    enemyKillCounts: run.enemyKillCounts,
    cardUnlockProgress: run.cardUnlockProgress,
    resources,
    storyIds: [...stories],
  };
}
