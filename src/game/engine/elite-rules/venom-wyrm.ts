import type { BuffType } from "../../schemas/enums";
import { applyBuff, removeBuff } from "../buffs";
import { alive, flag, setFlags, updateElite } from "./shared";
import type { EliteRule } from "./types";

const AILMENTS: readonly BuffType[] = [
  "POISON",
  "BLEED",
  "WEAK",
  "VULNERABLE",
  "STUN",
];

/** Sheds its skin once at half its HP: no ailment left, and more Strength. */
export const VENOM_WYRM: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, {
      molt: full ? 3 : 2,
      moltAt: Math.floor(enemy.maxHp / 2),
    }),
  sync: (state, enemy) =>
    alive(enemy) &&
    flag(enemy, "molt") &&
    enemy.currentHp <= flag(enemy, "moltAt")
      ? updateElite(state, enemy, (e) => ({
          ...e,
          buffs: applyBuff(
            AILMENTS.reduce((buffs, type) => removeBuff(buffs, type), e.buffs),
            "STRENGTH",
            flag(e, "molt")
          ),
          mechanicFlags: { ...e.mechanicFlags, molt: 0 },
        }))
      : state,
  badge: (_, enemy) =>
    flag(enemy, "molt")
      ? { value: flag(enemy, "molt"), max: flag(enemy, "moltAt") }
      : null,
};
