import type { CombatState } from "../schemas/combat-state";
import { drawCards } from "./deck";
import { gainInk } from "./ink-gain";
import { getLastingPower, takePowerUses } from "./lasting-powers";
import { beatBloodDrum } from "./pillar-effects";
import type { RNG } from "./rng";
import { addFightCounter } from "./turn-counters";

/** Refrains closed since the start of the fight. */
export const REFRAINS_CLOSED = "refrains_closed";

// Rhythm cards and the Griot's powers share a single beat counter.
export const REFRAIN_LENGTH = 3;

/** Choir: once per turn, the second beat already closes the Refrain. */
function closeEarly(state: CombatState): CombatState {
  const streak = state.rhythmStreak ?? 0;
  if (streak % REFRAIN_LENGTH !== REFRAIN_LENGTH - 1) return state;
  const { state: counted, uses } = takePowerUses(
    state,
    "SHORT_REFRAIN",
    1,
    getLastingPower(state, "SHORT_REFRAIN")
  );
  return uses > 0 ? { ...counted, rhythmStreak: streak + 1 } : state;
}

/** Choir, second upgrade: the first Refrain of a turn also gives Ink. */
function rewardFirstRefrain(state: CombatState): CombatState {
  const ink = getLastingPower(state, "INK_ON_REFRAIN");
  if (ink <= 0) return state;
  const { state: counted, uses } = takePowerUses(state, "INK_ON_REFRAIN", 1, 1);
  return uses > 0 ? gainInk(counted, ink) : state;
}

/** One more beat. The last one pays the same, from a card or from a power. */
export function advanceRefrain(
  state: CombatState,
  rng: RNG,
  drawReason: string
): CombatState {
  const beat = closeEarly({
    ...state,
    rhythmStreak: (state.rhythmStreak ?? 0) + 1,
    openingTrait:
      state.openingTrait === "GRIOT_REFRAIN"
        ? "GRIOT_REFRAIN_ACTIVE"
        : state.openingTrait,
  });
  if (beat.rhythmStreak! % REFRAIN_LENGTH !== 0) return beat;
  const closed = beatBloodDrum(
    rewardFirstRefrain(addFightCounter(beat, REFRAINS_CLOSED, 1))
  );
  const drawn = drawCards(closed, 1, rng, "PLAYER", drawReason);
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
