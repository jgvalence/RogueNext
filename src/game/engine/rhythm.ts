import type { CombatState } from "../schemas/combat-state";
import { drawCards } from "./deck";
import type { RNG } from "./rng";

// Rhythm cards and the Griot's powers share a single beat counter.
export const REFRAIN_LENGTH = 3;

/** One more beat. The last one pays the same, from a card or from a power. */
export function advanceRefrain(
  state: CombatState,
  rng: RNG,
  drawReason: string
): CombatState {
  const beat: CombatState = {
    ...state,
    rhythmStreak: (state.rhythmStreak ?? 0) + 1,
    openingTrait:
      state.openingTrait === "GRIOT_REFRAIN"
        ? "GRIOT_REFRAIN_ACTIVE"
        : state.openingTrait,
  };
  if (beat.rhythmStreak! % REFRAIN_LENGTH !== 0) return beat;
  const drawn = drawCards(beat, 1, rng, "PLAYER", drawReason);
  return {
    ...drawn,
    player: { ...drawn.player, energyCurrent: drawn.player.energyCurrent + 1 },
  };
}

/** Null when nothing can alternate yet: first card of the fight, or a Power. */
export function nextRhythmCardType(
  lastType: CombatState["lastPlayedCardType"]
) {
  if (lastType === "ATTACK") return "SKILL";
  if (lastType === "SKILL") return "ATTACK";
  return null;
}
