import { isCardSqueezed } from "@/game/engine/elite-rules";
import { getGazeDamage } from "@/game/engine/ordinary-rules";
import type { CombatState } from "@/game/schemas/combat-state";

type CardMark = {
  id: "gazed" | "called" | "squeezed" | "winded";
  value: number;
};

/** What the enemies do to this card of the hand, read on the card itself. */
export function getCardMarks(
  combatState: CombatState | undefined,
  instanceId: string | undefined
): CardMark[] {
  if (!combatState || !instanceId) return [];
  const gaze = getGazeDamage(combatState, instanceId);
  const { markedCard, windedCardIds } = combatState;
  return [
    ...(gaze > 0 ? [{ id: "gazed" as const, value: gaze }] : []),
    ...(markedCard?.mark === "CALLED" && markedCard.cardId === instanceId
      ? [{ id: "called" as const, value: 0 }]
      : []),
    ...(isCardSqueezed(combatState, instanceId)
      ? [{ id: "squeezed" as const, value: 0 }]
      : []),
    ...(windedCardIds?.includes(instanceId)
      ? [{ id: "winded" as const, value: 1 }]
      : []),
  ];
}
