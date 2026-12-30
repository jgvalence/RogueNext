import { registerBinderInkSpent } from "./late-enemies";
import type { CombatState } from "../schemas/combat-state";
import {
  registerBabaYagaBlockGain,
  registerBabaYagaInkSpent,
} from "./baba-yaga";
import {
  registerChapterGuardianBlockGain,
  registerChapterGuardianInkSpent,
} from "./chapter-guardian";
import { registerOsirisBlockGain } from "./osiris-judgment";

/**
 * Ink the hero spent this turn, for bosses that count it. Cards, Ink powers,
 * rewriting and "lose all your Ink" effects all go through here.
 * Nyarlathotep's taboo is registered on its own: it also reads the card type.
 */
export function registerBossInkSpent(
  state: CombatState,
  amount: number
): CombatState {
  return registerBabaYagaInkSpent(
    registerChapterGuardianInkSpent(
      registerBinderInkSpent(state, amount),
      amount
    ),
    amount
  );
}

/**
 * Block the hero gained by acting this turn, for bosses that count it: cards,
 * Ink powers, potions and the relics they trigger. Block that relics grant on
 * their own when the turn starts is left out, so it never costs a penalty.
 */
export function registerBossBlockGain(
  state: CombatState,
  amount: number
): CombatState {
  return registerOsirisBlockGain(
    registerBabaYagaBlockGain(
      registerChapterGuardianBlockGain(state, amount),
      amount
    ),
    amount
  );
}
