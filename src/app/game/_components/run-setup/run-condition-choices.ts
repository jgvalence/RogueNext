import {
  INFINITE_RUN_CONDITION_ID,
  VANILLA_RUN_CONDITION_ID,
  normalizeRunConditionIds,
} from "@/game/engine/run-conditions";

const MAX_NORMAL_CONDITION_CHOICES = 3;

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
  const offered = Array.from(
    new Set([VANILLA_RUN_CONDITION_ID, ...pending])
  ).slice(0, MAX_NORMAL_CONDITION_CHOICES);
  if (selectedId && !offered.includes(selectedId)) {
    return [...offered.slice(0, MAX_NORMAL_CONDITION_CHOICES - 1), selectedId];
  }
  return offered;
}
