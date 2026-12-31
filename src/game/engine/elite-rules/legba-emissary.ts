import { flag, setFlags, updateElite } from "./shared";
import type { EliteRule } from "./types";

const ATTACK_ROAD = 1;
const OTHER_ROAD = 2;

/** A first Skill or Power gives it Block, any other start a heavier blow. */
export const LEGBA_EMISSARY: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      roadHit: full ? 5 : 2,
      roadBlock: full ? 12 : 7,
    }),
  turn: (state, enemy) => setFlags(state, enemy, { road: 0 }),
  card: (state, enemy, { type }) => {
    if (flag(enemy, "road")) return state;
    if (type !== "SKILL" && type !== "POWER")
      return setFlags(state, enemy, { road: ATTACK_ROAD });
    return updateElite(state, enemy, (e) => ({
      ...e,
      block: e.block + flag(e, "roadBlock"),
      mechanicFlags: { ...e.mechanicFlags, road: OTHER_ROAD },
    }));
  },
  strike: (_, enemy) => ({
    hit: flag(enemy, "road") === OTHER_ROAD ? 0 : flag(enemy, "roadHit"),
  }),
  badge: (_, enemy) => ({
    value: flag(enemy, "road"),
    hit: flag(enemy, "roadHit"),
    block: flag(enemy, "roadBlock"),
  }),
};
