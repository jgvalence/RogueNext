import { collectCombatFeedback } from "../combat-feedback";
import { registerVanishedEnemy } from "../creature-effects";
import { alive, flag, setFlags, shareOfHp, updateElite } from "./shared";
import type { EliteRule } from "./types";

/** Weighs the last blow: too light, and it gets up again, once. */
export const ANUBIS_CHAMPION: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      secondLife: shareOfHp(enemy, full ? 35 : 25),
      verdict: full ? 12 : 8,
    }),
  sync: (state, enemy) => {
    const hp = flag(enemy, "secondLife");
    // HP below zero is what the last blow had too much.
    if (alive(enemy) || !hp) return state;
    if (-enemy.currentHp >= flag(enemy, "verdict"))
      return setFlags(state, enemy, { secondLife: 0 });
    return collectCombatFeedback(
      state,
      registerVanishedEnemy(
        updateElite(state, enemy, (e) => ({
          ...e,
          currentHp: hp,
          block: 0,
          mechanicFlags: { ...e.mechanicFlags, secondLife: 0 },
        }))
      )
    );
  },
  badge: (_, enemy) =>
    flag(enemy, "secondLife")
      ? { value: flag(enemy, "secondLife"), max: flag(enemy, "verdict") }
      : null,
};
