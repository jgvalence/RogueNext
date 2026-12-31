"use server";

import { z } from "zod";
import { requireAuth } from "@/lib/auth/helpers";
import { handleServerActionError, success } from "@/lib/errors/handlers";
import { Prisma, UserRole } from "@prisma/client";
import {
  getBestTimes,
  normalizeDifficultyMap,
} from "@/server/services/progression-stats.service";
import { prisma } from "@/lib/db/prisma";
import { computeMetaBonuses, planStoryPayment } from "@/game/engine/meta";
import { histoireDefinitions } from "@/game/data/histoires";
import type { MetaProgress } from "@/game/schemas/meta";
import { getBestInfiniteFloor } from "@/game/engine/difficulty";
import {
  clearFirstRunGuidedStoryTutorial,
  hasSeenLibraryIntroTutorial,
  markLibraryIntroTutorialSeen,
} from "@/game/engine/library-tutorial";
import { FIRST_RUN_GUIDED_STORY_ID } from "@/game/engine/first-run-script";
import {
  buildRunConditionCollectionRows,
  type RunConditionCollectionRow,
} from "@/game/engine/run-conditions";
import { readEnemyKillCountsFromResources } from "@/game/engine/bestiary";
import {
  getSpendableResources,
  getStartMerchantReservedResources,
} from "@/game/engine/merchant";
import { readBestCensorDifficulty } from "@/game/engine/censor-fight";
import type { RunState } from "@/game/schemas/run-state";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  playerName: string | null;
  playerTag: string;
  totalRuns: number;
  wonRuns: number;
  winRate: number;
  bestInfiniteFloor: number;
  /** Highest difficulty at which the Censor was beaten, 0 when never. */
  censorDifficulty: number | null;
  highestDifficulty: number | null;
  bestTimeAtHighestDifficultyMs: number | null;
  bestTimesByDifficulty: Array<{
    difficulty: number;
    timeMs: number;
  }>;
}

const LEADERBOARD_SORT_MODES = ["progression", "victory_time"] as const;
export type LeaderboardSortMode = (typeof LEADERBOARD_SORT_MODES)[number];
const MAX_LEADERBOARD_TIME_DIFFICULTY = 5;
/** Test accounts, whose victories were never played. */
const UNRANKED_USERNAMES = ["ToutDebloque"];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function getOrCreateProgression(
  userId: string,
  db: Prisma.TransactionClient = prisma
): Promise<MetaProgress> {
  const row = await db.userProgression.findUnique({
    where: { userId },
    select: {
      resources: true,
      unlockedStoryIds: true,
      totalRuns: true,
      winsByDifficulty: true,
      bestTimeByDifficultyMs: true,
    },
  });
  if (row) {
    return {
      resources: (row.resources as Record<string, number>) ?? {},
      unlockedStoryIds: (row.unlockedStoryIds as string[]) ?? [],
      totalRuns: row.totalRuns ?? 0,
      winsByDifficulty: normalizeDifficultyMap(row.winsByDifficulty),
      bestTimeByDifficultyMs: normalizeDifficultyMap(
        row.bestTimeByDifficultyMs
      ),
    };
  }
  await db.userProgression.create({
    data: { userId, resources: {}, unlockedStoryIds: [] },
  });
  return {
    resources: {},
    unlockedStoryIds: [],
    totalRuns: 0,
    winsByDifficulty: {},
    bestTimeByDifficultyMs: {},
  };
}

/**
 * Resources still owed by the runs in progress (start-merchant purchases are
 * only debited when the run ends). The Library must not spend them again.
 */
async function getActiveRunReservedResources(
  userId: string,
  accountResources: Record<string, number>,
  db: Prisma.TransactionClient = prisma
): Promise<Record<string, number>> {
  const activeRuns = await db.run.findMany({
    where: { userId, status: "IN_PROGRESS" },
    select: { state: true },
  });
  const reserved: Record<string, number> = {};
  for (const run of activeRuns) {
    const runReserved = getStartMerchantReservedResources(
      run.state as Partial<RunState> | null,
      accountResources
    );
    for (const [resource, amount] of Object.entries(runReserved)) {
      reserved[resource] = (reserved[resource] ?? 0) + (amount ?? 0);
    }
  }
  return reserved;
}

/** Progression as the Library shows it: reserved resources are not spendable. */
function withReservedResources(
  progression: MetaProgress,
  reserved: Record<string, number>
): MetaProgress {
  if (Object.keys(reserved).length === 0) return progression;
  return {
    ...progression,
    resources: getSpendableResources(progression.resources, reserved),
    reservedResources: reserved,
  };
}

function computeHighestDifficultyFromWins(
  winsByDifficulty: Record<string, number>
): number | null {
  let highest: number | null = null;
  for (const [difficultyKey, wins] of Object.entries(winsByDifficulty)) {
    if (wins <= 0) continue;
    const difficulty = Number(difficultyKey);
    if (!Number.isInteger(difficulty)) continue;
    highest = highest == null ? difficulty : Math.max(highest, difficulty);
  }
  return highest;
}

function computeBestTimeAcrossDifficulties(
  bestTimeByDifficultyMs: Record<string, number>
): number | null {
  let bestTimeMs: number | null = null;
  for (const value of Object.values(bestTimeByDifficultyMs)) {
    if (!Number.isFinite(value) || value <= 0) continue;
    bestTimeMs = bestTimeMs == null ? value : Math.min(bestTimeMs, value);
  }
  return bestTimeMs;
}

function extractBestTimesByDifficulty(
  bestTimeByDifficultyMs: Record<string, number>
): Array<{ difficulty: number; timeMs: number }> {
  return Object.entries(bestTimeByDifficultyMs)
    .map(([difficultyKey, timeMs]) => ({
      difficulty: Number(difficultyKey),
      timeMs: Math.max(0, Math.floor(timeMs)),
    }))
    .filter((entry) => Number.isInteger(entry.difficulty) && entry.timeMs > 0)
    .sort((a, b) => a.difficulty - b.difficulty);
}

function getBestTimeForDifficulty(
  bestTimesByDifficulty: Array<{ difficulty: number; timeMs: number }>,
  difficulty: number | null
): number | null {
  if (difficulty == null) {
    return bestTimesByDifficulty.reduce<number | null>(
      (best, entry) =>
        best == null ? entry.timeMs : Math.min(best, entry.timeMs),
      null
    );
  }

  return (
    bestTimesByDifficulty.find((entry) => entry.difficulty === difficulty)
      ?.timeMs ?? null
  );
}

// ---------------------------------------------------------------------------
// Public server actions
// ---------------------------------------------------------------------------

/**
 * Lit la progression méta de l'utilisateur connecté (crée si absente).
 */
export async function getProgressionAction() {
  try {
    const user = await requireAuth();
    const progression = await getOrCreateProgression(user.id!);
    const reserved = await getActiveRunReservedResources(
      user.id!,
      progression.resources
    );
    return success({
      progression: withReservedResources(progression, reserved),
    });
  } catch (error) {
    return handleServerActionError(error);
  }
}

/**
 * Retourne les ComputedMetaBonuses calculés depuis les histoires débloquées.
 */
export async function getComputedBonusesAction() {
  try {
    const user = await requireAuth();
    const progression = await getOrCreateProgression(user.id!);
    const bonuses = computeMetaBonuses(progression.unlockedStoryIds);
    return success({ bonuses });
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function dismissLibraryIntroTutorialAction() {
  try {
    const user = await requireAuth();
    const progression = await getOrCreateProgression(user.id!);

    if (hasSeenLibraryIntroTutorial(progression.resources)) {
      return success({ dismissed: true });
    }

    await prisma.userProgression.update({
      where: { userId: user.id! },
      data: {
        resources: markLibraryIntroTutorialSeen(
          progression.resources
        ) as Prisma.InputJsonValue,
      },
    });

    return success({ dismissed: true });
  } catch (error) {
    return handleServerActionError(error);
  }
}

export async function getRunConditionCollectionAction() {
  try {
    const user = await requireAuth();
    const row = await prisma.userProgression.findUnique({
      where: { userId: user.id! },
      select: { totalRuns: true, wonRuns: true, resources: true },
    });
    const totalRuns = row?.totalRuns ?? 0;
    const wonRuns = row?.wonRuns ?? 0;
    const resources = (row?.resources as Record<string, number>) ?? {};
    const enemyKillCounts = readEnemyKillCountsFromResources(resources);
    const conditions: RunConditionCollectionRow[] =
      buildRunConditionCollectionRows({
        totalRuns,
        wonRuns,
        enemyKillCounts,
        resources,
      });
    return success({
      runStats: {
        totalRuns,
        wonRuns,
      },
      conditions,
    });
  } catch (error) {
    return handleServerActionError(error);
  }
}

const getLeaderboardSchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  sort: z.enum(LEADERBOARD_SORT_MODES).optional(),
  /** Times of 8-room and 16-room floors are never ranked together. */
  floorLength: z.union([z.literal(8), z.literal(16)]).optional(),
  timeDifficulty: z
    .number()
    .int()
    .min(0)
    .max(MAX_LEADERBOARD_TIME_DIFFICULTY)
    .nullable()
    .optional(),
});

export async function getLeaderboardAction(
  input?: z.infer<typeof getLeaderboardSchema>
) {
  try {
    const {
      limit = 25,
      sort = "progression",
      timeDifficulty = null,
      floorLength = 8,
    } = getLeaderboardSchema.parse(input ?? {});

    const rows = await prisma.userProgression.findMany({
      where: {
        totalRuns: { gt: 0 },
        user: {
          role: {
            not: UserRole.ADMIN,
          },
          // `notIn` alone would also drop the players without a username.
          OR: [{ username: null }, { username: { notIn: UNRANKED_USERNAMES } }],
        },
      },
      orderBy: [
        { wonRuns: "desc" },
        { totalRuns: "desc" },
        { updatedAt: "asc" },
      ],
      select: {
        userId: true,
        totalRuns: true,
        wonRuns: true,
        resources: true,
        winsByDifficulty: true,
        bestTimeByDifficultyMs: true,
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    type LeaderboardCandidate = Omit<LeaderboardEntry, "rank"> & {
      selectedVictoryTimeMs: number | null;
    };

    const sorted: LeaderboardCandidate[] = rows
      .map((row) => {
        const winsByDifficulty = normalizeDifficultyMap(row.winsByDifficulty);
        const bestTimeByDifficultyMs = getBestTimes(
          row.bestTimeByDifficultyMs,
          floorLength
        );
        const highestDifficulty =
          computeHighestDifficultyFromWins(winsByDifficulty);
        const bestTimeMs = computeBestTimeAcrossDifficulties(
          bestTimeByDifficultyMs
        );
        const bestTimesByDifficulty = extractBestTimesByDifficulty(
          bestTimeByDifficultyMs
        );
        const bestTimeAtHighestDifficultyMs =
          highestDifficulty == null
            ? null
            : (bestTimesByDifficulty.find(
                (entry) => entry.difficulty === highestDifficulty
              )?.timeMs ?? null);
        const totalRuns = Math.max(0, Math.floor(row.totalRuns));
        const wonRuns = Math.max(0, Math.floor(row.wonRuns));
        const resources = (row.resources as Record<string, number>) ?? {};
        const bestInfiniteFloor = getBestInfiniteFloor(resources);

        return {
          userId: row.userId,
          playerName: row.user.name?.trim() || null,
          playerTag: row.userId.slice(-6).toUpperCase(),
          totalRuns,
          wonRuns,
          winRate: totalRuns > 0 ? wonRuns / totalRuns : 0,
          bestInfiniteFloor,
          censorDifficulty: readBestCensorDifficulty(resources),
          highestDifficulty,
          bestTimeAtHighestDifficultyMs:
            bestTimeAtHighestDifficultyMs ?? bestTimeMs,
          bestTimesByDifficulty,
          selectedVictoryTimeMs: getBestTimeForDifficulty(
            bestTimesByDifficulty,
            timeDifficulty
          ),
        };
      })
      // Without a time, a player has no rank to hold in the time ranking.
      .filter(
        (entry) =>
          sort !== "victory_time" || entry.selectedVictoryTimeMs != null
      )
      .sort((a, b) => {
        if (sort === "victory_time") {
          const timeGap =
            (a.selectedVictoryTimeMs ?? 0) - (b.selectedVictoryTimeMs ?? 0);
          if (timeGap !== 0) return timeGap;

          const aDifficulty = a.highestDifficulty ?? -1;
          const bDifficulty = b.highestDifficulty ?? -1;
          if (bDifficulty !== aDifficulty) {
            return bDifficulty - aDifficulty;
          }

          if (b.bestInfiniteFloor !== a.bestInfiniteFloor) {
            return b.bestInfiniteFloor - a.bestInfiniteFloor;
          }

          if (b.wonRuns !== a.wonRuns) {
            return b.wonRuns - a.wonRuns;
          }

          return a.userId.localeCompare(b.userId);
        }

        if (b.bestInfiniteFloor !== a.bestInfiniteFloor) {
          return b.bestInfiniteFloor - a.bestInfiniteFloor;
        }

        if (b.wonRuns !== a.wonRuns) {
          return b.wonRuns - a.wonRuns;
        }

        const aDifficulty = a.highestDifficulty ?? -1;
        const bDifficulty = b.highestDifficulty ?? -1;
        if (bDifficulty !== aDifficulty) {
          return bDifficulty - aDifficulty;
        }

        if (
          a.bestTimeAtHighestDifficultyMs == null &&
          b.bestTimeAtHighestDifficultyMs != null
        ) {
          return 1;
        }
        if (
          a.bestTimeAtHighestDifficultyMs != null &&
          b.bestTimeAtHighestDifficultyMs == null
        ) {
          return -1;
        }
        if (
          a.bestTimeAtHighestDifficultyMs != null &&
          b.bestTimeAtHighestDifficultyMs != null &&
          a.bestTimeAtHighestDifficultyMs !== b.bestTimeAtHighestDifficultyMs
        ) {
          return (
            a.bestTimeAtHighestDifficultyMs - b.bestTimeAtHighestDifficultyMs
          );
        }

        return a.userId.localeCompare(b.userId);
      });

    const leaderboard: LeaderboardEntry[] = sorted
      .slice(0, limit)
      .map((entry, index) => ({
        rank: index + 1,
        ...entry,
      }));

    return success({ leaderboard });
  } catch (error) {
    return handleServerActionError(error);
  }
}

const unlockStorySchema = z.object({
  storyId: z.string(),
  /** Compléter ce qui manque avec d'autres ressources, à deux pour une. */
  exchange: z.boolean().default(false),
});

/**
 * Débloque une Histoire en vérifiant prérequis + ressources disponibles.
 */
export async function unlockStoryAction(
  input: z.input<typeof unlockStorySchema>
) {
  try {
    const { storyId, exchange } = unlockStorySchema.parse(input);
    const user = await requireAuth();
    const userId = user.id!;

    // Trouver la définition
    const histoire = histoireDefinitions.find((h) => h.id === storyId);
    if (!histoire) throw new Error(`Histoire inconnue : ${storyId}`);

    // Lecture, vérification et débit dans une seule transaction : un autre
    // déblocage, un début ou une fin de partie ne peuvent pas s'intercaler et
    // faire payer deux fois les mêmes ressources.
    const unlocked = await prisma.$transaction(
      async (tx) => {
        const progression = await getOrCreateProgression(userId, tx);

        // Vérifier qu'elle n'est pas déjà débloquée
        if (progression.unlockedStoryIds.includes(storyId)) {
          throw new Error(`Histoire déjà débloquée : ${storyId}`);
        }

        // Vérifier les prérequis
        for (const prereq of histoire.prerequis) {
          if (!progression.unlockedStoryIds.includes(prereq)) {
            throw new Error(`Prérequis manquant : ${prereq}`);
          }
        }

        // Vérifier les ressources, sans compter celles que la partie en cours
        // doit encore débiter (achats du marchand de départ).
        const reserved = await getActiveRunReservedResources(
          userId,
          progression.resources,
          tx
        );
        const spendable = getSpendableResources(
          progression.resources,
          reserved
        );
        const payment = exchange
          ? planStoryPayment(spendable, histoire.cout)
          : null;
        for (const [resource, cost] of Object.entries(histoire.cout)) {
          const available = spendable[resource] ?? 0;
          if (!payment && available < cost) {
            throw new Error(
              (reserved[resource] ?? 0) > 0
                ? `Ressources réservées par l'expédition en cours : ${resource} (${available}/${cost} disponibles)`
                : `Ressources insuffisantes : ${resource} (${available}/${cost})`
            );
          }
        }

        // Débiter les ressources et ajouter l'histoire
        const updatedResources = { ...progression.resources };
        for (const [resource, amount] of Object.entries(
          payment?.debit ?? histoire.cout
        )) {
          updatedResources[resource] =
            (updatedResources[resource] ?? 0) - amount;
        }
        const finalResources =
          storyId === FIRST_RUN_GUIDED_STORY_ID
            ? clearFirstRunGuidedStoryTutorial(updatedResources)
            : updatedResources;
        const updatedStoryIds = [...progression.unlockedStoryIds, storyId];

        await tx.userProgression.update({
          where: { userId },
          data: {
            resources: finalResources as Prisma.InputJsonValue,
            unlockedStoryIds: updatedStoryIds as Prisma.InputJsonValue,
          },
        });

        return { finalResources, reserved, updatedStoryIds };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 15000,
      }
    );

    return success({
      unlockedStoryId: storyId,
      resources: getSpendableResources(
        unlocked.finalResources,
        unlocked.reserved
      ),
      unlockedStoryIds: unlocked.updatedStoryIds,
    });
  } catch (error) {
    return handleServerActionError(error);
  }
}
