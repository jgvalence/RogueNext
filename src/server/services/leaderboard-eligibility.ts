import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { SHORT_FLOOR } from "@/game/engine/floor-format";
import type { RankedFloorLength } from "@/server/services/progression-stats.service";

/**
 * An account flag, kept with its other counters in `resources` so that no
 * database change is needed. Only the server writes it.
 */
const EXCLUDED_KEY = "__RANKING_EXCLUDED";

type Resources = Record<string, number>;
/** Number of wins by difficulty. */
type Wins = Record<string, number>;

export const isExcludedFromRanking = (resources: Resources): boolean =>
  (resources[EXCLUDED_KEY] ?? 0) > 0;

/** Wins on today's floors, by player. */
export interface ShortFloorWins {
  all: Map<string, Wins>;
  /** Among them, those the server found impossible. */
  doubtful: Map<string, Wins>;
}

/**
 * Accounts only count their wins together. The history tells the floors of 8
 * rooms, online since 27 December 2026, from the former ones: a won run has
 * left every room of its last floor.
 */
export async function getShortFloorWins(): Promise<ShortFloorWins> {
  const countWins = async (filter: Prisma.RunSummaryWhereInput = {}) => {
    const rows = await prisma.runSummary.groupBy({
      by: ["userId", "difficultyLevel"],
      where: {
        status: "VICTORY",
        roomReached: { lte: SHORT_FLOOR.rooms },
        ...filter,
      },
      _count: { id: true },
    });
    const wins = new Map<string, Wins>();
    for (const { userId, difficultyLevel, _count } of rows)
      wins.set(userId, {
        ...wins.get(userId),
        [difficultyLevel]: _count.id,
      });
    return wins;
  };
  const [all, doubtful] = await Promise.all([
    countWins(),
    countWins({ analytics: { path: ["isDoubtful"], equals: true } }),
  ]);
  return { all, doubtful };
}

const subtractWins = (wins: Wins, removed: Wins = {}): Wins =>
  Object.fromEntries(
    Object.entries(wins).map(([difficulty, count]) => [
      difficulty,
      Math.max(0, count - (removed[difficulty] ?? 0)),
    ])
  );

/** The wins of a player that count in one of the two rankings. */
export function getRankedWins(
  userId: string,
  accountWins: Wins,
  { all, doubtful }: ShortFloorWins,
  floorLength: RankedFloorLength
): Wins {
  return floorLength === 8
    ? subtractWins(all.get(userId) ?? {}, doubtful.get(userId))
    : subtractWins(accountWins, all.get(userId));
}

export const sumWins = (wins: Wins = {}): number =>
  Object.values(wins).reduce((sum, count) => sum + count, 0);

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
