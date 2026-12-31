import { useCallback, useState } from "react";
import type { CensorFight, RunState } from "@/game/schemas/run-state";
import { recordCensorFightAction } from "@/server/actions/run";

type CensorStage = "DOOR" | "FIGHT" | "EPILOGUE" | "OVER";

const RECORD_ATTEMPTS = 3;
const RECORD_RETRY_MS = 2000;

/** The hero has read the ending already: a refused save is only sent again. */
async function record(runId: string, fight: CensorFight): Promise<void> {
  for (let attempt = 1; attempt <= RECORD_ATTEMPTS; attempt++) {
    const result = await recordCensorFightAction({ runId, fight }).catch(
      () => null
    );
    if (result?.success) return;
    await new Promise((resolve) => setTimeout(resolve, RECORD_RETRY_MS));
  }
}

/** The door of the victory screen, the fight behind it, then the epilogue. */
export function useCensorFight(
  run: RunState,
  /** Saves the victory; false when the server did not confirm it. */
  saveVictory: () => Promise<boolean>
) {
  const [stage, setStage] = useState<CensorStage>("DOOR");
  const [fight, setFight] = useState<CensorFight | null>(null);
  const { runId } = run;

  const enter = useCallback(async () => {
    const isSaved = await saveVictory();
    if (isSaved) setStage("FIGHT");
    return isSaved;
  }, [saveVictory]);

  const end = useCallback(
    (outcome: CensorFight) => {
      setFight(outcome);
      setStage("EPILOGUE");
      void record(runId, outcome);
    },
    [runId]
  );

  const close = useCallback(() => setStage("OVER"), []);

  return { stage, fight, enter, end, close };
}
