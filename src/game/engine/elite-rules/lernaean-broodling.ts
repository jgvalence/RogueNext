import { flag, setFlags, shareOfHp } from "./shared";
import type { EliteRule } from "./types";

const MAX_HEADS = 3;

/** A card that hurts it too much at once makes another head bite. */
export const LERNAEAN_BROODLING: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      heads: 0,
      headBite: full ? 4 : 3,
      cut: shareOfHp(enemy, full ? 15 : 20),
    }),
  begin: (state, enemy) =>
    setFlags(state, enemy, { hpBeforeCard: enemy.currentHp }),
  card: (state, enemy) => {
    const lost = flag(enemy, "hpBeforeCard") - enemy.currentHp;
    return setFlags(state, enemy, {
      heads: Math.min(
        MAX_HEADS,
        flag(enemy, "heads") + (lost > flag(enemy, "cut") ? 1 : 0)
      ),
    });
  },
  strike: (_, enemy) => ({
    bites: flag(enemy, "heads"),
    bite: flag(enemy, "headBite"),
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "heads"),
    max: MAX_HEADS,
    cut: flag(enemy, "cut"),
    bite: flag(enemy, "headBite"),
  }),
};
