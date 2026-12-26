import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

function normalizeNumberMap(
  input: unknown,
  keyPattern: RegExp
): Record<string, number> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!keyPattern.test(key)) continue;
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    out[key] = Math.max(0, Math.floor(value));
  }
  return out;
}

export function normalizeDifficultyMap(input: unknown): Record<string, number> {
  return normalizeNumberMap(input, /^\d+$/);
}

/**
 * Floors went from 16 to 8 rooms: the two kinds of runs never share a ranking.
 * In the same column, "2" is the best D2 time on 16 rooms and "8:2" on 8 rooms.
 */
export type RankedFloorLength = 8 | 16;

const SHORT_FLOOR_PREFIX = "8:";

/** Best times by difficulty, for one floor length. */
export function getBestTimes(
  input: unknown,
  floorLength: RankedFloorLength
): Record<string, number> {
  if (floorLength === 16) return normalizeDifficultyMap(input);
  return Object.fromEntries(
    Object.entries(normalizeNumberMap(input, /^8:\d+$/)).map(([key, time]) => [
      key.slice(SHORT_FLOOR_PREFIX.length),
      time,
    ])
  );
}

function normalizeDifficultyLevel(level: number): number {
  return Math.max(0, Math.floor(level));
}

export async function incrementRunStatsInternal(
  userId: string,
  status: "VICTORY" | "DEFEAT" | "ABANDONED",
  count = 1,
  options?: {
    difficultyLevel?: number;
    runDurationMs?: number;
    floorLength?: number;
  },
  db: Prisma.TransactionClient = prisma
): Promise<void> {
  if (count <= 0) return;
  try {
    const row = await db.userProgression.findUnique({ where: { userId } });
    const baseTotal = row?.totalRuns ?? 0;
    const baseWon = row?.wonRuns ?? 0;
    const baseLost = row?.lostRuns ?? 0;
    const baseAbandoned = row?.abandonedRuns ?? 0;

    await db.userProgression.upsert({
      where: { userId },
      create: {
        userId,
        resources: (row?.resources as Record<string, number>) ?? {},
        unlockedStoryIds: (row?.unlockedStoryIds as string[]) ?? [],
        totalRuns: count,
        wonRuns: status === "VICTORY" ? count : 0,
        lostRuns: status === "DEFEAT" ? count : 0,
        abandonedRuns: status === "ABANDONED" ? count : 0,
      },
      update: {
        totalRuns: baseTotal + count,
        wonRuns: baseWon + (status === "VICTORY" ? count : 0),
        lostRuns: baseLost + (status === "DEFEAT" ? count : 0),
        abandonedRuns: baseAbandoned + (status === "ABANDONED" ? count : 0),
      },
    });

    const canTrackDifficultyStats =
      status === "VICTORY" && options?.difficultyLevel != null;
    if (!canTrackDifficultyStats) return;

    const difficultyLevel = normalizeDifficultyLevel(options.difficultyLevel!);
    const difficultyKey = String(difficultyLevel);
    const durationMs = Math.max(0, Math.floor(options?.runDurationMs ?? 0));

    try {
      const difficultyRow = await db.userProgression.findUnique({
        where: { userId },
        select: { winsByDifficulty: true, bestTimeByDifficultyMs: true },
      });

      const winsByDifficulty = normalizeDifficultyMap(
        difficultyRow?.winsByDifficulty
      );
      const bestTimeByDifficultyMs = normalizeNumberMap(
        difficultyRow?.bestTimeByDifficultyMs,
        /^(8:)?\d+$/
      );
      winsByDifficulty[difficultyKey] =
        (winsByDifficulty[difficultyKey] ?? 0) + count;

      if (durationMs > 0 && count === 1) {
        const timeKey =
          options.floorLength === 8
            ? `${SHORT_FLOOR_PREFIX}${difficultyKey}`
            : difficultyKey;
        const currentBest = bestTimeByDifficultyMs[timeKey];
        if (currentBest == null || durationMs < currentBest) {
          bestTimeByDifficultyMs[timeKey] = durationMs;
        }
      }

      await db.userProgression.update({
        where: { userId },
        data: {
          winsByDifficulty: winsByDifficulty as Prisma.InputJsonValue,
          bestTimeByDifficultyMs:
            bestTimeByDifficultyMs as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      if (db !== prisma) throw error;
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2022"
      ) {
        return;
      }
      throw error;
    }
  } catch (error) {
    if (db !== prisma) throw error;
    // Backward compatibility during rollout: if run stats columns are missing
    // in the database, skip stat increments but keep gameplay functional.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2022"
    ) {
      return;
    }
    throw error;
  }
}
