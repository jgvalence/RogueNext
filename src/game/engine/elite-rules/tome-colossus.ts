import { applyBuff, removeBuff } from "../buffs";
import { flag, setFlags, shareOfHp, updateElite } from "./shared";
import type { EliteRule } from "./types";

/** Closes its cover each turn: thorns while it holds, a heavier blow after. */
export const TOME_COLOSSUS: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      cover: shareOfHp(enemy, full ? 12 : 10),
      coverThorns: full ? 2 : 1,
      coverAnger: 25,
    }),
  turn: (state, enemy) =>
    updateElite(state, enemy, (e) => ({
      ...e,
      block: e.block + flag(e, "cover"),
      buffs: applyBuff(
        removeBuff(e.buffs, "THORNS"),
        "THORNS",
        flag(e, "coverThorns")
      ),
      mechanicFlags: { ...e.mechanicFlags, covered: 1 },
    })),
  // Its Block falls by itself when the enemies start: only the hero breaks it.
  sync: (state, enemy) =>
    state.phase === "PLAYER_TURN" && flag(enemy, "covered") && enemy.block <= 0
      ? updateElite(state, enemy, (e) => ({
          ...e,
          buffs: removeBuff(e.buffs, "THORNS"),
          mechanicFlags: { ...e.mechanicFlags, covered: 0 },
        }))
      : state,
  strike: (_, enemy) => ({
    percent: flag(enemy, "covered") ? flag(enemy, "coverAnger") : 0,
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "covered") ? flag(enemy, "coverAnger") : 0,
    anger: flag(enemy, "coverAnger"),
    cover: flag(enemy, "cover"),
    thorns: flag(enemy, "coverThorns"),
  }),
};
