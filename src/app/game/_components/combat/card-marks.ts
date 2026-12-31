import { getGazeDamage } from "@/game/engine/ordinary-rules";
import type { CombatState } from "@/game/schemas/combat-state";

type CardMark = { id: "gazed"; value: number };

/** What the enemies do to this card of the hand, read on the card itself. */
export function getCardMarks(
  combatState: CombatState | undefined,
  instanceId: string | undefined
): CardMark[] {
  if (!combatState || !instanceId) return [];
  const gaze = getGazeDamage(combatState, instanceId);
  return gaze > 0 ? [{ id: "gazed", value: gaze }] : [];
}
