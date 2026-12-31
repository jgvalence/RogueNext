import {
  flag,
  getLostThisTurn,
  ownRule,
  rememberHp,
  setFlags,
  shareOfHp,
} from "./shared";
import type { EliteRule } from "./types";

const HIT_PER_INK = 2;
const MAX_HIT = 8;

/** Steals Ink and strikes with it, until a heavy turn makes it spill it all. */
export const INK_ARCHON: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      theft: full ? 2 : 1,
      stolenInk: full ? 2 : 1,
      spill: shareOfHp(enemy, 35),
    }),
  turn: rememberHp,
  sync: (state, enemy) => {
    const ink = flag(enemy, "stolenInk");
    if (!ink || getLostThisTurn(enemy) < flag(enemy, "spill")) return state;
    const { inkCurrent, inkMax } = state.player;
    return {
      ...setFlags(state, enemy, { stolenInk: 0 }),
      player: {
        ...state.player,
        inkCurrent: Math.max(inkCurrent, Math.min(inkMax, inkCurrent + ink)),
      },
    };
  },
  // Counts what the action itself has just drained.
  act: (state, enemy, before) => {
    const left = Math.max(0, state.player.inkCurrent - flag(enemy, "theft"));
    return {
      // What it lost before stealing does not make it spill this Ink.
      ...setFlags(state, enemy, {
        hpAtTurn: enemy.currentHp,
        stolenInk:
          flag(enemy, "stolenInk") +
          Math.max(0, before.player.inkCurrent - left),
      }),
      player: { ...state.player, inkCurrent: left },
    };
  },
  strike: (_, enemy) => ({
    hit: Math.min(MAX_HIT, flag(enemy, "stolenInk") * HIT_PER_INK),
  }),
  intent: ({ player }, enemy) =>
    player.inkCurrent > 0 ? [ownRule("STEAL_INK", flag(enemy, "theft"))] : [],
  badge: (_, enemy) => ({
    value: flag(enemy, "stolenInk"),
    theft: flag(enemy, "theft"),
    spill: flag(enemy, "spill"),
    hit: HIT_PER_INK,
    max: MAX_HIT,
  }),
};
