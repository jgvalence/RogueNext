import type { EnemyState } from "../../schemas/entities";
import { flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

const getHit = (enemy: EnemyState) =>
  Math.max(0, flag(enemy, "lead") - flag(enemy, "steps")) *
  flag(enemy, "stride");

/** Runs after the hero: each card played is one step away from its fangs. */
export const WILD_HUNT_HOUND: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { lead: full ? 5 : 4, stride: full ? 3 : 2 }),
  turn: (state, enemy) => setFlags(state, enemy, { steps: 0 }),
  card: (state, enemy) =>
    setFlags(state, enemy, { steps: flag(enemy, "steps") + 1 }),
  strike: (_, enemy) => ({ hit: getHit(enemy) }),
  badge: (_, enemy) => ({
    value: getHit(enemy),
    steps: Math.min(flag(enemy, "steps"), flag(enemy, "lead")),
    max: flag(enemy, "lead"),
    stride: flag(enemy, "stride"),
  }),
};
