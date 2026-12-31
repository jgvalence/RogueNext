import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const CALM_PER_INK = 2;
const MAX_CALM = 6;

/** Hits harder, and each Ink the hero keeps calms it down. */
export const SEKHMET_CHOSEN: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { fury: full ? 5 : 3 }),
  strike: ({ player }, enemy) => ({
    hit:
      flag(enemy, "fury") -
      Math.min(MAX_CALM, player.inkCurrent * CALM_PER_INK),
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "fury"),
    max: MAX_CALM,
    extra: CALM_PER_INK,
  }),
};
