import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getCensorDoor, recordCensorFight } from "@/game/engine/censor-fight";
import type { CensorFight, RunState } from "@/game/schemas/run-state";
import { getOwnedRunForUser } from "./run-persistence.service";

/**
 * Keeps the outcome of the last fight, once for each run already won. Nothing
 * else of the run changes, so a lost fight never touches the victory.
 */
export async function recordCensorFightForUser(input: {
  userId: string;
  runId: string;
  fight: CensorFight;
}): Promise<boolean> {
  return prisma.$transaction(
    async (tx) => {
      const run = await getOwnedRunForUser(input.userId, input.runId, tx);
      const state = run.state as unknown as RunState;
      if (
        run.status !== "VICTORY" ||
        getCensorDoor(state) !== "OPEN" ||
        state.censorFight
      )
        return false;
      await tx.run.update({
        where: { id: run.id },
        data: {
          state: {
            ...state,
            censorFight: input.fight,
          } as unknown as Prisma.InputJsonValue,
        },
      });
      const progression = await tx.userProgression.findUnique({
        where: { userId: input.userId },
        select: { resources: true },
      });
      if (!progression) return true;
      await tx.userProgression.update({
        where: { userId: input.userId },
        data: {
          resources: recordCensorFight(
            (progression.resources as Record<string, number>) ?? {},
            input.fight.won,
            state.selectedDifficultyLevel ?? 0
          ),
        },
      });
      return true;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15000,
    }
  );
}
