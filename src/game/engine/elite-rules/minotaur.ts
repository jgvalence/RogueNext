import { applyBuff } from "../buffs";
import { flag, ownRule, setFlags, updateElite } from "./shared";
import type { EliteRule } from "./types";

const ATTACK = 1;
const SKILL = 2;
const OTHER = 3;

/** Charges at full speed: the last card of the turn says how it ends. */
export const MINOTAUR: EliteRule = {
  start: (state, enemy, { full }) =>
    setFlags(state, enemy, { charge: full ? 40 : 25 }),
  turn: (state, enemy) => setFlags(state, enemy, { lastCard: 0 }),
  card: (state, enemy, { type }) =>
    setFlags(state, enemy, {
      lastCard: type === "ATTACK" ? ATTACK : type === "SKILL" ? SKILL : OTHER,
    }),
  strike: (_, enemy) => ({
    percent: flag(enemy, "lastCard") === SKILL ? 0 : flag(enemy, "charge"),
  }),
  act: (state, enemy) =>
    flag(enemy, "lastCard") === ATTACK
      ? updateElite(state, enemy, (e) => ({
          ...e,
          buffs: applyBuff(e.buffs, "VULNERABLE", 1, 2),
        }))
      : state,
  intent: (_, enemy) =>
    flag(enemy, "lastCard") === ATTACK ? [ownRule("EXPOSE")] : [],
  badge: (_, enemy) => ({
    value: flag(enemy, "lastCard") === SKILL ? 0 : flag(enemy, "charge"),
    max: flag(enemy, "charge"),
  }),
};
