import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const PLUMAGE = 4;

/** Sheds a feather for each blow it takes, and strikes with those left. */
export const QUETZAL_HARBINGER: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { featherHit: full ? 2 : 1 }),
  turn: (state, enemy) => setFlags(state, enemy, { feathers: PLUMAGE }),
  // An ally can strike once the turn is over: the next hit weakens at once.
  blow: (state, enemy) => {
    const feathers = Math.max(0, flag(enemy, "feathers") - 1);
    return setFlags(state, enemy, {
      feathers,
      strikeHit: feathers * flag(enemy, "featherHit"),
    });
  },
  strike: (_, enemy) => ({
    hit: flag(enemy, "feathers") * flag(enemy, "featherHit"),
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "feathers"),
    max: PLUMAGE,
    hit: flag(enemy, "featherHit"),
  }),
};
