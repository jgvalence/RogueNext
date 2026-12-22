import type { CombatState } from "../schemas/combat-state";

// Rhythm cards and the Griot's powers share a single beat counter.
export const REFRAIN_LENGTH = 3;

export function advanceRefrain(state: CombatState) {
  return {
    ...state,
    rhythmStreak: (state.rhythmStreak ?? 0) + 1,
    openingTrait:
      state.openingTrait === "GRIOT_REFRAIN"
        ? "GRIOT_REFRAIN_ACTIVE"
        : state.openingTrait,
  };
}

export function nextRhythmCardType(
  lastType: CombatState["lastPlayedCardType"]
) {
  if (lastType === "ATTACK") return "SKILL";
  if (lastType === "SKILL") return "ATTACK";
  return null;
}
