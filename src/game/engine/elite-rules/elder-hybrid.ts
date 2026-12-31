import type { CardType } from "../../schemas/enums";
import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const TYPES: readonly CardType[] = [
  "ATTACK",
  "SKILL",
  "POWER",
  "STATUS",
  "CURSE",
];
const MAX_HIT = 8;

/** Learns from repetition: two cards of the same type in a row feed its blow. */
export const ELDER_HYBRID: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { lesson: full ? 2 : 1 }),
  turn: (state, enemy) => setFlags(state, enemy, { lastType: 0, repeats: 0 }),
  card: (state, enemy, { type }) => {
    const lastType = TYPES.indexOf(type) + 1;
    return setFlags(state, enemy, {
      lastType,
      repeats:
        flag(enemy, "repeats") + (lastType === flag(enemy, "lastType") ? 1 : 0),
    });
  },
  strike: (_, enemy) => ({
    hit: Math.min(MAX_HIT, flag(enemy, "repeats") * flag(enemy, "lesson")),
  }),
  badge: (_, enemy) => ({
    value: Math.min(MAX_HIT, flag(enemy, "repeats") * flag(enemy, "lesson")),
    lesson: flag(enemy, "lesson"),
    max: MAX_HIT,
  }),
};
