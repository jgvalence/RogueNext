import {
  INFINITE_RUN_CONDITION_ID,
  VANILLA_RUN_CONDITION_ID,
  normalizeRunConditionIds,
} from "@/game/engine/run-conditions";

/**
 * Modifier cards shown on the run setup screen: "no modifier" first, then the
 * offered ones, in a fixed order. Picking a card must not move it; a selected
 * id that is not on offer (an older save) takes the last slot.
 */
export function buildNormalConditionChoices(
  pendingChoices: readonly string[],
  selectedId: string | null
): string[] {
  const pending = normalizeRunConditionIds(pendingChoices).filter(
    (id) => id !== INFINITE_RUN_CONDITION_ID
  );
  const offered = Array.from(new Set([VANILLA_RUN_CONDITION_ID, ...pending]));
  return selectedId && !offered.includes(selectedId)
    ? [...offered.slice(0, -1), selectedId]
    : offered;
}
