import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

/**
 * Two account flags, kept with its other counters in `resources` so that no
 * database change is needed. Only the server writes them.
 */
const EXCLUDED_KEY = "__RANKING_EXCLUDED";
const UNVERIFIED_WINS_PREFIX = "__RANKING_UNVERIFIED_WINS__";

type Resources = Record<string, number>;

/** A victory its player keeps, but that the ranking does not count. */
export function countUnverifiedWin(
  resources: Resources,
  difficultyLevel: number
): Resources {
  const key = `${UNVERIFIED_WINS_PREFIX}${difficultyLevel}`;
  return { ...resources, [key]: (resources[key] ?? 0) + 1 };
}

/** Wins set aside, by difficulty. */
export function readUnverifiedWins(resources: Resources): Resources {
  return Object.fromEntries(
    Object.entries(resources)
      .filter(([key]) => key.startsWith(UNVERIFIED_WINS_PREFIX))
      .map(([key, wins]) => [key.slice(UNVERIFIED_WINS_PREFIX.length), wins])
  );
}

export const isExcludedFromRanking = (resources: Resources): boolean =>
  (resources[EXCLUDED_KEY] ?? 0) > 0;

export interface RankedWins {
  winsByDifficulty: Resources;
  totalRuns: number;
  wonRuns: number;
}

/** The same counters, without the wins that were set aside. */
export function keepVerifiedWins(
  counters: RankedWins,
  resources: Resources
): RankedWins {
  const unverified = readUnverifiedWins(resources);
  const setAside = Object.values(unverified).reduce((sum, n) => sum + n, 0);
  return {
    winsByDifficulty: Object.fromEntries(
      Object.entries(counters.winsByDifficulty).map(([difficulty, wins]) => [
        difficulty,
        Math.max(0, wins - (unverified[difficulty] ?? 0)),
      ])
    ),
    totalRuns: Math.max(0, counters.totalRuns - setAside),
    wonRuns: Math.max(0, counters.wonRuns - setAside),
  };
}

/** Takes a player out of the ranking, or puts them back. Nothing is erased. */
export async function setExcludedFromRanking(
  userId: string,
  isExcluded: boolean
): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      const { resources } = await tx.userProgression.findUniqueOrThrow({
        where: { userId },
        select: { resources: true },
      });
      const next = { ...(resources as Resources) };
      if (isExcluded) next[EXCLUDED_KEY] = 1;
      else delete next[EXCLUDED_KEY];
      await tx.userProgression.update({
        where: { userId },
        data: { resources: next as Prisma.InputJsonValue },
      });
    },
    // A run that ends at the same time rewrites the same column.
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

/** Left out of the balance statistics: doubtful runs and excluded players. */
export async function getTrustedRunsFilter(): Promise<Prisma.RunSummaryWhereInput> {
  const [doubtful, excluded] = await Promise.all([
    prisma.runSummary.findMany({
      where: { analytics: { path: ["isDoubtful"], equals: true } },
      select: { id: true },
    }),
    prisma.userProgression.findMany({
      where: { resources: { path: [EXCLUDED_KEY], gt: 0 } },
      select: { userId: true },
    }),
  ]);
  return {
    id: { notIn: doubtful.map((run) => run.id) },
    userId: { notIn: excluded.map((player) => player.userId) },
  };
}
