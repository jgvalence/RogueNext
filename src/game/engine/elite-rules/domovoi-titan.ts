import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

/** The house spirit wants its share: leave it 1 Energy, or it takes offence. */
export const DOMOVOI_TITAN: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { offence: full ? 25 : 15 }),
  strike: ({ player }, enemy) => ({
    percent: player.energyCurrent >= 1 ? 0 : flag(enemy, "offence"),
  }),
  badge: ({ player }, enemy) => ({
    value: player.energyCurrent >= 1 ? 0 : flag(enemy, "offence"),
    max: flag(enemy, "offence"),
  }),
};
