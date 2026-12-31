import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const OMENS = [2, 3, 4] as const;
const ANGER_PERCENT = 40;
/** What the exact number of cards takes off the blow. */
const PEACE_PERCENT = -33;

/** Announces how many cards to play: any other number makes her hit harder. */
export const MORRIGAN_CHOSEN: EliteRule = {
  start: (state, enemy) => setFlags(state, enemy, { omen: 0, omenCards: 0 }),
  turn: (state, enemy, rng) =>
    setFlags(state, enemy, {
      omen: rng.pick(OMENS.filter((omen) => omen !== flag(enemy, "omen"))),
      omenCards: 0,
    }),
  card: (state, enemy) =>
    setFlags(state, enemy, { omenCards: flag(enemy, "omenCards") + 1 }),
  strike: (_, enemy) => ({
    percent:
      flag(enemy, "omenCards") === flag(enemy, "omen")
        ? PEACE_PERCENT
        : ANGER_PERCENT,
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "omen"),
    max: flag(enemy, "omenCards"),
    extra: ANGER_PERCENT,
  }),
};
