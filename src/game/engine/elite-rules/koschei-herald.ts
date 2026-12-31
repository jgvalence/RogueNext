import { nanoid } from "nanoid";
import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import { applyBuff } from "../buffs";
import { collectCombatFeedback } from "../combat-feedback";
import { alive, flag, setFlags, shareOfHp, updateElite } from "./shared";
import type { EliteRule } from "./types";

export const SOUL_CARD_ID = "herald_soul";
/** The soul is among the next cards of the draw pile when the fight starts. */
const SOUL_DEPTH = 9;
const PILES = ["drawPile", "hand", "discardPile"] as const;
const isSoul = (card: { definitionId: string }) =>
  card.definitionId === SOUL_CARD_ID;

/** Without its soul, the Herald stops healing and opens itself to your cards. */
function breakSoul(state: CombatState, enemy: EnemyState): CombatState {
  if (!alive(enemy) || !flag(enemy, "soulHeal")) return state;
  return collectCombatFeedback(
    state,
    updateElite(state, enemy, (e) => ({
      ...e,
      mechanicFlags: { ...e.mechanicFlags, soulHeal: 0 },
      buffs: applyBuff(e.buffs, "VULNERABLE", 1, 2),
    }))
  );
}

/** Its soul is a card of the hero: it recovers until this card is played. */
export const KOSCHEI_HERALD: EliteRule = {
  start: (state, enemy, { full, rng }) => {
    const place = rng.nextInt(0, Math.min(SOUL_DEPTH, state.drawPile.length));
    return {
      ...setFlags(state, enemy, {
        soulHeal: shareOfHp(enemy, full ? 12 : 8),
      }),
      drawPile: [
        ...state.drawPile.slice(0, place),
        { instanceId: nanoid(), definitionId: SOUL_CARD_ID, upgraded: false },
        ...state.drawPile.slice(place),
      ],
    };
  },
  card: (state, enemy, card) =>
    isSoul(card) ? breakSoul(state, enemy) : state,
  // The soul also breaks when it is exhausted, and leaves with the Herald.
  sync: (state, enemy) => {
    if (state.exhaustPile.some(isSoul)) return breakSoul(state, enemy);
    if (alive(enemy) && flag(enemy, "soulHeal")) return state;
    if (!PILES.some((pile) => state[pile].some(isSoul))) return state;
    return PILES.reduce(
      (current, pile) => ({
        ...current,
        [pile]: current[pile].filter((card) => !isSoul(card)),
      }),
      state
    );
  },
  act: (state, enemy) =>
    updateElite(state, enemy, (e) => ({
      ...e,
      currentHp: Math.min(e.maxHp, e.currentHp + flag(e, "soulHeal")),
    })),
  intent: (_, enemy) =>
    flag(enemy, "soulHeal")
      ? [
          {
            source: "ability",
            type: "HEAL_SELF",
            value: flag(enemy, "soulHeal"),
          },
        ]
      : [],
  badge: (_, enemy) =>
    flag(enemy, "soulHeal") ? { value: flag(enemy, "soulHeal") } : null,
};
