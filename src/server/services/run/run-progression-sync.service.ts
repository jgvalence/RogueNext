import { Prisma, type Run } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  mergeEnemyKillCounts,
  mergeEncounteredEnemies,
  readEnemyKillCountsFromResources,
  readEncounteredEnemiesFromResources,
  writeEnemyKillCountsToResources,
  writeEncounteredEnemiesToResources,
} from "@/game/engine/bestiary";
import {
  readUnlockProgressFromResources,
  writeUnlockProgressToResources,
} from "@/game/engine/card-unlocks";
import {
  getEarnedResourceMultiplierForRun,
  recordCharacterDifficultyVictory,
  unlockNextDifficultyOnVictory,
  updateBestGoldInSingleRun,
  updateBestInfiniteFloor,
} from "@/game/engine/difficulty";
import { isInfiniteRunConditionId } from "@/game/engine/run-conditions";
import { BiomeResource } from "@/game/schemas/enums";
import type { RunState } from "@/game/schemas/run-state";
import { incrementRunStatsInternal } from "@/server/services/progression-stats.service";
import { getFloorFormat } from "@/game/engine/floor-format";
import { markFirstRunGuidedStoryTutorialPending } from "@/game/engine/library-tutorial";
import { writeScribeChoicesToResources } from "@/game/engine/scribe-memory";
import { countUnverifiedWin } from "@/server/services/leaderboard-eligibility";
import {
  capEarnedResources,
  findRunDoubts,
  type RunDoubt,
} from "./run-plausibility";

const EMPTY_CARD_UNLOCK_PROGRESS = {
  enteredBiomes: {},
  biomeRunsCompleted: {},
  eliteKillsByBiome: {},
  bossKillsByBiome: {},
  byCharacter: {},
};

export interface SyncRunEndProgressionInput {
  userId: string;
  run: Run;
  status: "VICTORY" | "DEFEAT" | "ABANDONED";
  runDurationMs?: number;
  earnedResources?: Record<string, number>;
  startMerchantSpentResources?: Record<string, number>;
  scriptedOutcome?: "FIRST_RUN_ENERGY_TUTORIAL";
  encounteredEnemies?: RunState["encounteredEnemies"];
  enemyKillCounts?: RunState["enemyKillCounts"];
}

function scaleEarnedResources(
  earnedResources: Record<string, number>,
  multiplier: number
): Record<string, number> {
  const scaledResources: Record<string, number> = {};

  for (const [key, amount] of Object.entries(earnedResources)) {
    scaledResources[key] = amount * multiplier;
  }

  return scaledResources;
}

function addScaledResources(
  baseResources: Record<string, number>,
  earnedResources: Record<string, number>
): Record<string, number> {
  const nextResources = { ...baseResources };

  for (const [key, amount] of Object.entries(earnedResources)) {
    nextResources[key] = (nextResources[key] ?? 0) + Math.round(amount);
  }

  return nextResources;
}

function applySpentStartMerchantResources(
  baseResources: Record<string, number>,
  spentResources: Record<string, number>
): Record<string, number> {
  const nextResources = { ...baseResources };

  for (const [resource, spent] of Object.entries(spentResources)) {
    const safeSpent = Math.max(0, Math.floor(spent ?? 0));
    nextResources[resource] = Math.max(
      0,
      (nextResources[resource] ?? 0) - safeSpent
    );
  }

  return nextResources;
}

const BIOME_RESOURCE_KEYS = new Set<string>(BiomeResource.options);

// Only biome currencies can be spent at the start merchant; any other key in a
// client value would debit an account flag or counter instead.
function mergeSpentResources(
  ...sources: Array<Record<string, number> | undefined>
): Record<string, number> {
  const merged: Record<string, number> = {};
  for (const source of sources) {
    for (const [resource, spent] of Object.entries(source ?? {})) {
      if (!BIOME_RESOURCE_KEYS.has(resource)) continue;
      const safeSpent = Number.isFinite(spent)
        ? Math.max(0, Math.floor(spent))
        : 0;
      merged[resource] = Math.max(merged[resource] ?? 0, safeSpent);
    }
  }
  return merged;
}

function mergeProgressMap(
  target: Record<string, number>,
  source: Record<string, number> | undefined
): void {
  if (!source) return;

  for (const [key, value] of Object.entries(source)) {
    target[key] = Math.max(target[key] ?? 0, value ?? 0);
  }
}

function mergeCharacterProgressMap(
  target: Record<
    string,
    {
      enteredBiomes: Record<string, number>;
      biomeRunsCompleted: Record<string, number>;
      eliteKillsByBiome: Record<string, number>;
      bossKillsByBiome: Record<string, number>;
    }
  >,
  source:
    | Record<
        string,
        {
          enteredBiomes: Record<string, number>;
          biomeRunsCompleted: Record<string, number>;
          eliteKillsByBiome: Record<string, number>;
          bossKillsByBiome: Record<string, number>;
        }
      >
    | undefined
): void {
  if (!source) return;

  for (const [characterId, characterProgress] of Object.entries(source)) {
    const nextTarget = target[characterId] ?? {
      enteredBiomes: {},
      biomeRunsCompleted: {},
      eliteKillsByBiome: {},
      bossKillsByBiome: {},
    };
    mergeProgressMap(nextTarget.enteredBiomes, characterProgress.enteredBiomes);
    mergeProgressMap(
      nextTarget.biomeRunsCompleted,
      characterProgress.biomeRunsCompleted
    );
    mergeProgressMap(
      nextTarget.eliteKillsByBiome,
      characterProgress.eliteKillsByBiome
    );
    mergeProgressMap(
      nextTarget.bossKillsByBiome,
      characterProgress.bossKillsByBiome
    );
    target[characterId] = nextTarget;
  }
}

function buildStandardRunResources(
  currentResources: Record<string, number>,
  runState: RunState,
  status: SyncRunEndProgressionInput["status"]
): Record<string, number> {
  const currentUnlockProgress =
    readUnlockProgressFromResources(currentResources);
  const runUnlockProgress =
    runState.cardUnlockProgress ?? EMPTY_CARD_UNLOCK_PROGRESS;
  const mergedUnlockProgress = {
    enteredBiomes: { ...currentUnlockProgress.enteredBiomes },
    biomeRunsCompleted: { ...currentUnlockProgress.biomeRunsCompleted },
    eliteKillsByBiome: { ...currentUnlockProgress.eliteKillsByBiome },
    bossKillsByBiome: { ...currentUnlockProgress.bossKillsByBiome },
    byCharacter: { ...(currentUnlockProgress.byCharacter ?? {}) },
  };

  mergeProgressMap(
    mergedUnlockProgress.enteredBiomes,
    runUnlockProgress.enteredBiomes
  );
  mergeProgressMap(
    mergedUnlockProgress.biomeRunsCompleted,
    runUnlockProgress.biomeRunsCompleted
  );
  mergeProgressMap(
    mergedUnlockProgress.eliteKillsByBiome,
    runUnlockProgress.eliteKillsByBiome
  );
  mergeProgressMap(
    mergedUnlockProgress.bossKillsByBiome,
    runUnlockProgress.bossKillsByBiome
  );
  mergeCharacterProgressMap(
    mergedUnlockProgress.byCharacter,
    runUnlockProgress.byCharacter
  );

  const resourcesWithUnlocks = writeUnlockProgressToResources(
    currentResources,
    mergedUnlockProgress
  );
  const difficultyLevelForUnlock = runState.selectedDifficultyLevel ?? 0;
  const characterIdForUnlock =
    (runState.characterId as string | undefined) ?? "scribe";
  const resourcesWithDifficultyUnlock =
    status === "VICTORY"
      ? unlockNextDifficultyOnVictory(
          resourcesWithUnlocks,
          difficultyLevelForUnlock,
          characterIdForUnlock
        )
      : resourcesWithUnlocks;
  const resourcesWithCharacterDifficultyWin =
    status === "VICTORY"
      ? recordCharacterDifficultyVictory(
          resourcesWithDifficultyUnlock,
          characterIdForUnlock,
          difficultyLevelForUnlock
        )
      : resourcesWithDifficultyUnlock;

  return updateBestGoldInSingleRun(
    resourcesWithCharacterDifficultyWin,
    Math.max(runState.maxGoldReached ?? 0, runState.gold ?? 0)
  );
}

// Every end status (victory, defeat, abandon) keeps validated answers.
// The first answer recorded for a scene wins; see scribe-memory.ts.
function applyScribeChoices(
  resources: Record<string, number>,
  runState: RunState
): Record<string, number> {
  return writeScribeChoicesToResources(resources, runState.scribeChoices);
}

/** Returns why this run stays out of the ranking: nothing for an honest one. */
export async function syncRunEndProgression(
  input: SyncRunEndProgressionInput,
  db: Prisma.TransactionClient = prisma
): Promise<RunDoubt[]> {
  const runState = input.run.state as unknown as RunState;
  const isInfiniteRun = isInfiniteRunConditionId(
    runState.selectedRunConditionId
  );

  const progression = await db.userProgression.findUnique({
    where: { userId: input.userId },
    select: { resources: true, unlockedStoryIds: true, totalRuns: true },
  });
  const currentResourcesBase =
    (progression?.resources as Record<string, number>) ?? {};
  const evidence = {
    state: runState,
    startedAt: input.run.createdAt,
    endedAt: new Date(),
    accountResources: currentResourcesBase,
  };
  const doubts = findRunDoubts(evidence, input.status);
  const earnedResources = isInfiniteRun
    ? {}
    : capEarnedResources(
        input.earnedResources ?? runState.earnedResources ?? {},
        evidence,
        (progression?.totalRuns ?? 0) === 0
      );
  const difficultyLevel = runState.selectedDifficultyLevel ?? 0;
  const earnedResourceMultiplier = getEarnedResourceMultiplierForRun(
    currentResourcesBase,
    runState.characterId ?? "scribe",
    difficultyLevel,
    input.status
  );
  // Never debit less than the saved run recorded: a stale or missing client
  // value must not erase a start-merchant purchase.
  const startMerchantSpentResources = mergeSpentResources(
    runState.startMerchantSpentResources,
    input.startMerchantSpentResources
  );
  const currentResources = applySpentStartMerchantResources(
    currentResourcesBase,
    startMerchantSpentResources
  );
  const currentResourcesWithEarned = addScaledResources(
    currentResources,
    scaleEarnedResources(earnedResources, earnedResourceMultiplier)
  );

  let nextResources = currentResourcesWithEarned;
  if (!isInfiniteRun)
    nextResources = buildStandardRunResources(
      currentResourcesWithEarned,
      runState,
      input.status
    );
  // Of an endless run, the account only keeps the record: it must be real.
  else if (doubts.length === 0)
    nextResources = updateBestInfiniteFloor(
      currentResourcesWithEarned,
      runState.floor,
      difficultyLevel
    );
  if (input.status === "VICTORY" && doubts.length > 0)
    nextResources = countUnverifiedWin(nextResources, difficultyLevel);

  nextResources = applyScribeChoices(nextResources, runState);
  if (
    input.scriptedOutcome === "FIRST_RUN_ENERGY_TUTORIAL" ||
    (runState.firstRunScript?.enabled &&
      (runState.earnedResources.PAGES ?? 0) >= 11)
  ) {
    nextResources = markFirstRunGuidedStoryTutorialPending(nextResources);
  }

  const mergedEncounteredEnemies = mergeEncounteredEnemies(
    readEncounteredEnemiesFromResources(currentResourcesBase),
    input.encounteredEnemies ?? runState.encounteredEnemies ?? {}
  );
  nextResources = writeEncounteredEnemiesToResources(
    nextResources,
    mergedEncounteredEnemies
  );

  const mergedEnemyKillCounts = mergeEnemyKillCounts(
    readEnemyKillCountsFromResources(currentResourcesBase),
    input.enemyKillCounts ?? runState.enemyKillCounts ?? {}
  );
  nextResources = writeEnemyKillCountsToResources(
    nextResources,
    mergedEnemyKillCounts
  );

  await db.userProgression.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      resources: nextResources as unknown as Prisma.InputJsonValue,
      unlockedStoryIds: (progression?.unlockedStoryIds as string[]) ?? [],
    },
    update: {
      resources: nextResources as unknown as Prisma.InputJsonValue,
    },
  });

  const runDurationMs = Math.max(
    0,
    Math.floor(
      input.runDurationMs ??
        runState.activePlayMs ??
        Date.now() - input.run.createdAt.getTime()
    )
  );
  await incrementRunStatsInternal(
    input.userId,
    input.status,
    1,
    {
      difficultyLevel: runState.selectedDifficultyLevel ?? 0,
      // No time is kept from a doubtful run.
      runDurationMs: doubts.length > 0 ? 0 : runDurationMs,
      floorLength: getFloorFormat(runState.map).rooms,
    },
    db
  );
  return doubts;
}
