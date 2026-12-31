import { characterDefinitions } from "../data/characters";
import type { RunState } from "../schemas/run-state";
import { getUnlockedMaxDifficultyForCharacter } from "./difficulty";

/*
 * Each difficulty from D0 to D4 keeps one key, found by winning it once with
 * any hero. The keys open the door of the Censor and bring the next meetings
 * with the Erased Scribe. They are counted from the victories already saved,
 * so an account that played before the keys existed has them too.
 */
export const LIBRARY_KEY_COUNT = 5;

type Wins = Record<string, number> | null | undefined;

/** Winning a difficulty needs all the ones below: the highest one is enough. */
const countKeys = (opened: number, wins: Wins): number =>
  Math.min(
    LIBRARY_KEY_COUNT,
    Object.entries(wins ?? {}).reduce(
      (keys, [level, count]) =>
        count > 0 ? Math.max(keys, Number(level) + 1) : keys,
      Math.max(0, opened)
    )
  );

type KeyRun = Partial<
  Pick<
    RunState,
    | "selectedDifficultyLevel"
    | "unlockedDifficultyLevelSnapshot"
    | "winsByDifficultySnapshot"
  >
>;

/** Keys held while the run is played: D3 cannot be chosen without three. */
export const getKeysDuringRun = (run: KeyRun): number =>
  countKeys(
    Math.max(
      run.selectedDifficultyLevel ?? 0,
      run.unlockedDifficultyLevelSnapshot ?? 0
    ),
    run.winsByDifficultySnapshot
  );

/** Keys held once the run is won, with the one it may have brought. */
export const getKeysAfterVictory = (run: KeyRun): number =>
  Math.max(
    getKeysDuringRun(run),
    countKeys((run.selectedDifficultyLevel ?? 0) + 1, null)
  );

/** Keys of an account, outside of any run. */
export const readLibraryKeys = (
  resources: Record<string, number>,
  winsByDifficulty: Wins
): number =>
  countKeys(
    Math.max(
      ...characterDefinitions.map(({ id }) =>
        getUnlockedMaxDifficultyForCharacter(resources, id)
      )
    ),
    winsByDifficulty
  );
