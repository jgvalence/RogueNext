import { GAME_CONSTANTS } from "@/game/constants";
import { createRNG } from "@/game/engine/rng";
import { drawNextBiomeChoices } from "@/game/engine/run";
import type { RunState } from "@/game/schemas/run-state";

export function normalizeRunHpFromMetaBonuses(
  state: RunState,
  nextExtraHpBonus: number
): Pick<RunState, "playerMaxHp" | "playerCurrentHp"> {
  const previousExtraHpBonus = state.metaBonuses?.extraHp ?? 0;
  const extraHpDelta = nextExtraHpBonus - previousExtraHpBonus;
  const nextPlayerMaxHp = Math.max(1, state.playerMaxHp + extraHpDelta);
  const nextPlayerCurrentHp = Math.max(
    0,
    Math.min(nextPlayerMaxHp, state.playerCurrentHp + extraHpDelta)
  );

  return {
    playerMaxHp: nextPlayerMaxHp,
    playerCurrentHp: nextPlayerCurrentHp,
  };
}

export function recoverPendingBiomeChoices(
  state: RunState,
  normalizedCurrentRoom: number,
  isInfiniteRun: boolean,
  extraChoices = 0
): RunState["pendingBiomeChoices"] {
  const totalRooms = state.map?.length ?? GAME_CONSTANTS.ROOMS_PER_FLOOR;
  const needsBiomeChoicesRecovery =
    state.pendingBiomeChoices === null &&
    state.combat === null &&
    normalizedCurrentRoom >= totalRooms &&
    (isInfiniteRun || state.floor < GAME_CONSTANTS.MAX_FLOORS);

  if (!needsBiomeChoicesRecovery) {
    return state.pendingBiomeChoices ?? null;
  }

  return drawNextBiomeChoices(
    createRNG(`${state.seed}-recover-biomes-floor-${state.floor}`),
    state.floor,
    state.currentBiome,
    extraChoices
  );
}
