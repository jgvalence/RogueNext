import { scaleCombatDelay } from "./combat-speed";

/** Time to see the page tear and read two sentences, even in fast fights. */
export const bossPhaseDuration = () => Math.max(2600, scaleCombatDelay(3400));

/** The Censor falls: black and silence, before the page that tells the rest. */
export const CENSOR_FALL_MS = 1900;

/** A click meant for the fight, just before, does not skip the scene. */
export const PHASE_SKIP_DELAY_MS = 450;
